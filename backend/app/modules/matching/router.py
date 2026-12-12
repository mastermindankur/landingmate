from datetime import timedelta
from urllib.parse import quote
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.core.rate_limit import limiter
from app.modules.auth.dependencies import get_current_user
from app.modules.geo.models import ClusterCompatibility, DestinationLocality
from app.modules.groups.models import GroupMember, RideGroup
from app.modules.groups.schemas import RideGroupSummary
from app.modules.matching.engine import score_travel_request_pair
from app.modules.matching.schemas import MatchListResponse, MatchedPassengerResponse
from app.modules.trips.models import TravelRequest
from app.modules.trips.router import _serialize as serialize_travel_request
from app.modules.users.models import User

router = APIRouter(prefix="/matches", tags=["matching"])


def _build_compatibility_map(
    db: Session, airport_id: UUID
) -> dict[tuple[UUID, UUID], int]:
    rows = db.scalars(
        select(ClusterCompatibility).where(
            ClusterCompatibility.airport_id == airport_id
        )
    ).all()
    compat: dict[tuple[UUID, UUID], int] = {}
    for row in rows:
        compat[(row.cluster_a_id, row.cluster_b_id)] = row.compatibility_score
        if row.is_bidirectional:
            compat[(row.cluster_b_id, row.cluster_a_id)] = row.compatibility_score
    return compat


@router.get(
    "",
    response_model=MatchListResponse,
    summary="Find compatible co-travellers for a travel request",
)
@limiter.limit("30/minute")
def find_matches(
    request: Request,
    travel_request_id: UUID = Query(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> MatchListResponse:
    """Run the matching engine for the user's active travel request."""
    source = db.scalar(
        select(TravelRequest)
        .options(
            joinedload(TravelRequest.airport),
            joinedload(TravelRequest.locality).joinedload(DestinationLocality.cluster),
            joinedload(TravelRequest.user),
        )
        .where(TravelRequest.id == travel_request_id)
    )
    if not source or source.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Travel request not found.",
        )
    if source.status == "matched":
        return MatchListResponse(
            request=serialize_travel_request(source),
            matches=[],
            open_groups=[],
        )
    if source.status != "active":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only active travel requests can be matched.",
        )

    window_start = source.arrival_datetime_utc - timedelta(
        minutes=source.max_wait_minutes
    )
    window_end = source.arrival_datetime_utc + timedelta(
        minutes=source.max_wait_minutes
    )

    candidates = db.scalars(
        select(TravelRequest)
        .options(
            joinedload(TravelRequest.locality).joinedload(DestinationLocality.cluster),
            joinedload(TravelRequest.user),
        )
        .where(
            TravelRequest.airport_id == source.airport_id,
            TravelRequest.status == "active",
            TravelRequest.user_id != current_user.id,
            TravelRequest.arrival_datetime_utc >= window_start,
            TravelRequest.arrival_datetime_utc <= window_end,
        )
    ).all()

    compat_map = _build_compatibility_map(db, source.airport_id)
    matches: list[MatchedPassengerResponse] = []

    for candidate in candidates:
        if not candidate.user.is_active or candidate.user.is_suspended:
            continue
        scored = score_travel_request_pair(source, candidate, compat_map)
        if scored is None:
            continue
        score, reasons = scored
        wa_url: str | None = None
        if (
            candidate.user.share_whatsapp_with_group
            and candidate.user.whatsapp_number
        ):
            digits = candidate.user.whatsapp_number.lstrip("+")
            msg = quote(
                f"Hi {candidate.user.display_name}! I'm {current_user.display_name} on LandingMate. "
                f"I see we're both arriving at {source.airport.iata_code} on {source.arrival_date} "
                f"(you at {candidate.arrival_time.strftime('%H:%M')} IST for {candidate.locality.name}, "
                f"me at {source.arrival_time.strftime('%H:%M')} IST for {source.locality.name}). "
                f"Would you like to share an Uber/Ola/cab and split the fare?"
            )
            wa_url = f"https://wa.me/{digits}?text={msg}"

        matches.append(
            MatchedPassengerResponse(
                travel_request_id=candidate.id,
                display_name=candidate.user.display_name,
                locality_name=candidate.locality.name,
                cluster_name=candidate.locality.cluster.name,
                arrival_date=candidate.arrival_date,
                arrival_time=candidate.arrival_time,
                passenger_count=candidate.passenger_count,
                luggage_count=candidate.luggage_count,
                max_wait_minutes=candidate.max_wait_minutes,
                compatibility_score=score,
                match_reasons=reasons,
                whatsapp_url=wa_url,
            )
        )

    matches.sort(key=lambda m: m.compatibility_score, reverse=True)

    candidate_groups = db.scalars(
        select(RideGroup)
        .options(
            joinedload(RideGroup.airport),
            joinedload(RideGroup.host),
            joinedload(RideGroup.primary_locality).joinedload(
                DestinationLocality.cluster
            ),
            joinedload(RideGroup.members),
        )
        .where(
            RideGroup.airport_id == source.airport_id,
            RideGroup.status == "open",
            RideGroup.departure_datetime_utc >= window_start,
            RideGroup.departure_datetime_utc <= window_end,
        )
    ).unique().all()

    open_groups: list[RideGroupSummary] = []
    for grp in candidate_groups:
        grp_cluster_id = grp.primary_locality.cluster_id
        src_cluster_id = source.locality.cluster_id
        if grp_cluster_id != src_cluster_id and (src_cluster_id, grp_cluster_id) not in compat_map:
            continue
        cur_pax = sum(m.passenger_count for m in grp.members)
        cur_bags = sum(m.luggage_count for m in grp.members)
        if cur_pax + source.passenger_count > grp.max_passengers:
            continue
        if cur_bags + source.luggage_count > grp.max_luggage:
            continue
        open_groups.append(
            RideGroupSummary(
                id=grp.id,
                airport_iata=grp.airport.iata_code,
                primary_locality_name=grp.primary_locality.name,
                cluster_name=grp.primary_locality.cluster.name,
                host_display_name=grp.host.display_name,
                departure_datetime_utc=grp.departure_datetime_utc,
                max_passengers=grp.max_passengers,
                current_passengers=cur_pax,
                max_luggage=grp.max_luggage,
                current_luggage=cur_bags,
                status=grp.status,
            )
        )

    return MatchListResponse(
        request=serialize_travel_request(source),
        matches=matches,
        open_groups=open_groups,
    )
