from datetime import datetime, timedelta, timezone
from uuid import UUID
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.modules.auth.dependencies import get_current_user
from app.modules.geo.flight_provider import (
    LocalDirectoryFlightProvider,
    normalize_flight_number,
)
from app.modules.geo.models import Airport, ClusterCompatibility, DestinationLocality
from app.modules.matching.engine import score_travel_request_pair
from app.modules.trips.models import TravelRequest
from app.modules.trips.schemas import (
    TravelRequestCreate,
    TravelRequestResponse,
    TravelRequestUpdate,
)
from app.modules.users.models import User

router = APIRouter(prefix="/travel-requests", tags=["travel-requests"])
_flight_provider = LocalDirectoryFlightProvider()


def _to_utc(arrival_date, arrival_time, tz_name: str) -> datetime:
    local_dt = datetime.combine(arrival_date, arrival_time).replace(
        tzinfo=ZoneInfo(tz_name)
    )
    return local_dt.astimezone(timezone.utc)


def _serialize(req: TravelRequest, match_count: int = 0) -> TravelRequestResponse:
    return TravelRequestResponse(
        id=req.id,
        airport_id=req.airport_id,
        airport_iata=req.airport.iata_code,
        airport_city=req.airport.city,
        locality_id=req.locality_id,
        locality_name=req.locality.name,
        cluster_name=req.locality.cluster.name,
        airline_code=req.airline_code,
        flight_number=req.flight_number,
        arrival_date=req.arrival_date,
        arrival_time=req.arrival_time,
        arrival_datetime_utc=req.arrival_datetime_utc,
        passenger_count=req.passenger_count,
        luggage_count=req.luggage_count,
        max_wait_minutes=req.max_wait_minutes,
        status=req.status,
        match_count=match_count,
        created_at=req.created_at,
    )


@router.post(
    "",
    response_model=TravelRequestResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new travel request",
)
def create_travel_request(
    payload: TravelRequestCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> TravelRequestResponse:
    """Create a travel request, auto-resolving arrival time from flight directory when omitted."""
    airport = db.get(Airport, payload.airport_id)
    if not airport or not airport.is_active:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Selected airport not found.",
        )

    locality = db.scalar(
        select(DestinationLocality)
        .options(joinedload(DestinationLocality.cluster))
        .where(
            DestinationLocality.id == payload.locality_id,
            DestinationLocality.airport_id == airport.id,
            DestinationLocality.is_active.is_(True),
        )
    )
    if not locality:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Selected destination area not found for this airport.",
        )

    resolved_time = payload.arrival_time
    clean_airline = payload.airline_code.strip().upper() if payload.airline_code else None
    clean_flight = (
        normalize_flight_number(payload.flight_number, clean_airline or "")
        if payload.flight_number
        else None
    )

    if resolved_time is None and clean_airline and clean_flight:
        lookup = _flight_provider.lookup(
            db=db,
            airport_id=airport.id,
            airline_code=clean_airline,
            flight_number=clean_flight,
            arrival_date=payload.arrival_date,
        )
        if lookup.found and lookup.scheduled_arrival_time is not None:
            resolved_time = lookup.scheduled_arrival_time

    if resolved_time is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Could not auto-detect arrival time for this flight. Please enter your arrival time.",
        )

    req = TravelRequest(
        user_id=current_user.id,
        airport_id=airport.id,
        locality_id=locality.id,
        airline_code=clean_airline,
        flight_number=clean_flight,
        arrival_date=payload.arrival_date,
        arrival_time=resolved_time,
        arrival_datetime_utc=_to_utc(
            payload.arrival_date, resolved_time, airport.timezone
        ),
        passenger_count=payload.passenger_count,
        luggage_count=payload.luggage_count,
        max_wait_minutes=payload.max_wait_minutes,
        status="active",
    )
    db.add(req)
    db.commit()

    saved = db.scalar(
        select(TravelRequest)
        .options(
            joinedload(TravelRequest.airport),
            joinedload(TravelRequest.locality).joinedload(DestinationLocality.cluster),
        )
        .where(TravelRequest.id == req.id)
    )
    return _serialize(saved)


@router.get(
    "/mine",
    response_model=list[TravelRequestResponse],
    summary="List current user's travel requests",
)
def list_my_travel_requests(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[TravelRequestResponse]:
    """Return the authenticated user's travel requests with live match counts."""
    rows = db.scalars(
        select(TravelRequest)
        .options(
            joinedload(TravelRequest.airport),
            joinedload(TravelRequest.locality).joinedload(DestinationLocality.cluster),
        )
        .where(TravelRequest.user_id == current_user.id)
        .order_by(TravelRequest.arrival_datetime_utc.desc())
    ).all()

    compat_cache: dict[UUID, dict[tuple[UUID, UUID], int]] = {}
    results: list[TravelRequestResponse] = []

    for r in rows:
        count = 0
        if r.status == "active":
            if r.airport_id not in compat_cache:
                pairs = db.scalars(
                    select(ClusterCompatibility).where(
                        ClusterCompatibility.airport_id == r.airport_id
                    )
                ).all()
                cmap: dict[tuple[UUID, UUID], int] = {}
                for p in pairs:
                    cmap[(p.cluster_a_id, p.cluster_b_id)] = p.compatibility_score
                    if p.is_bidirectional:
                        cmap[(p.cluster_b_id, p.cluster_a_id)] = p.compatibility_score
                compat_cache[r.airport_id] = cmap

            w_start = r.arrival_datetime_utc - timedelta(minutes=r.max_wait_minutes)
            w_end = r.arrival_datetime_utc + timedelta(minutes=r.max_wait_minutes)
            candidates = db.scalars(
                select(TravelRequest)
                .options(
                    joinedload(TravelRequest.locality).joinedload(
                        DestinationLocality.cluster
                    ),
                    joinedload(TravelRequest.user),
                )
                .where(
                    TravelRequest.airport_id == r.airport_id,
                    TravelRequest.status == "active",
                    TravelRequest.user_id != current_user.id,
                    TravelRequest.arrival_datetime_utc >= w_start,
                    TravelRequest.arrival_datetime_utc <= w_end,
                )
            ).all()
            for cand in candidates:
                if not cand.user.is_active or cand.user.is_suspended:
                    continue
                if (
                    score_travel_request_pair(r, cand, compat_cache[r.airport_id])
                    is not None
                ):
                    count += 1

        results.append(_serialize(r, match_count=count))

    return results


@router.patch(
    "/{request_id}",
    response_model=TravelRequestResponse,
    summary="Edit an active travel request",
)
def update_travel_request(
    request_id: UUID,
    payload: TravelRequestUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> TravelRequestResponse:
    """Update locality, arrival time, or capacity on the user's own active request."""
    req = db.scalar(
        select(TravelRequest)
        .options(
            joinedload(TravelRequest.airport),
            joinedload(TravelRequest.locality).joinedload(DestinationLocality.cluster),
        )
        .where(TravelRequest.id == request_id)
    )
    if not req or req.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Travel request not found.",
        )
    if req.status != "active":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only active travel requests can be edited.",
        )

    updates = payload.model_dump(exclude_unset=True)
    if "locality_id" in updates:
        loc = db.scalar(
            select(DestinationLocality).where(
                DestinationLocality.id == updates["locality_id"],
                DestinationLocality.airport_id == req.airport_id,
                DestinationLocality.is_active.is_(True),
            )
        )
        if not loc:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Destination area not found for this airport.",
            )

    for field, value in updates.items():
        setattr(req, field, value)

    req.arrival_datetime_utc = _to_utc(
        req.arrival_date, req.arrival_time, req.airport.timezone
    )
    db.add(req)
    db.commit()

    refreshed = db.scalar(
        select(TravelRequest)
        .options(
            joinedload(TravelRequest.airport),
            joinedload(TravelRequest.locality).joinedload(DestinationLocality.cluster),
        )
        .where(TravelRequest.id == req.id)
    )
    return _serialize(refreshed)


@router.delete(
    "/{request_id}",
    summary="Cancel a travel request",
)
def cancel_travel_request(
    request_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, str]:
    """Cancel the authenticated user's travel request."""
    req = db.get(TravelRequest, request_id)
    if not req or req.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Travel request not found.",
        )
    req.status = "cancelled"
    db.add(req)
    db.commit()
    return {"message": "Travel request cancelled."}


@router.post(
    "/{request_id}/mark-matched",
    response_model=TravelRequestResponse,
    summary="Mark travel request as matched and hide from further matching",
)
def mark_travel_request_matched(
    request_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> TravelRequestResponse:
    """Mark an active travel request as matched so the passenger is no longer shown to others."""
    req = db.scalar(
        select(TravelRequest)
        .options(
            joinedload(TravelRequest.airport),
            joinedload(TravelRequest.locality).joinedload(DestinationLocality.cluster),
        )
        .where(TravelRequest.id == request_id)
    )
    if not req or req.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Travel request not found.",
        )
    if req.status == "cancelled":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cancelled travel requests cannot be marked as matched.",
        )
    req.status = "matched"
    db.add(req)
    db.commit()
    db.refresh(req)
    return _serialize(req)


@router.post(
    "/{request_id}/reopen",
    response_model=TravelRequestResponse,
    summary="Re-open a matched travel request for matching",
)
def reopen_travel_request(
    request_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> TravelRequestResponse:
    """Re-open a matched travel request if plans change."""
    req = db.scalar(
        select(TravelRequest)
        .options(
            joinedload(TravelRequest.airport),
            joinedload(TravelRequest.locality).joinedload(DestinationLocality.cluster),
        )
        .where(TravelRequest.id == request_id)
    )
    if not req or req.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Travel request not found.",
        )
    if req.status != "matched":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only matched travel requests can be reopened.",
        )
    req.status = "active"
    db.add(req)
    db.commit()
    db.refresh(req)
    return _serialize(req)
