from datetime import datetime, timezone
from urllib.parse import quote
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.modules.auth.dependencies import get_current_user
from app.modules.geo.models import DestinationLocality
from app.modules.groups.models import GroupMember, JoinRequest, RideGroup
from app.modules.groups.schemas import (
    GroupMemberResponse,
    JoinRequestCreate,
    JoinRequestRespond,
    JoinRequestResponse,
    RideGroupCreate,
    RideGroupResponse,
)
from app.modules.trips.models import TravelRequest
from app.modules.users.models import User

router = APIRouter(tags=["groups"])


def build_whatsapp_url(
    phone_e164: str, airport_iata: str, locality_name: str
) -> str:
    """Build a zero-cost WhatsApp deep link with a pre-filled cab-sharing message."""
    digits = phone_e164.lstrip("+")
    text = quote(
        f"Hi! We matched on LandingMate for {airport_iata} arrival heading toward {locality_name}. Let's share an Uber/Ola!"
    )
    return f"https://wa.me/{digits}?text={text}"


def _load_group(db: Session, group_id: UUID) -> RideGroup | None:
    return db.scalar(
        select(RideGroup)
        .options(
            joinedload(RideGroup.airport),
            joinedload(RideGroup.primary_locality).joinedload(
                DestinationLocality.cluster
            ),
            joinedload(RideGroup.members).joinedload(GroupMember.user),
        )
        .where(RideGroup.id == group_id)
    )


def _serialize_group(
    group: RideGroup,
    current_user: User,
    my_join_status: str | None = None,
) -> RideGroupResponse:
    current_pax = sum(m.passenger_count for m in group.members)
    current_bags = sum(m.luggage_count for m in group.members)
    is_member = any(m.user_id == current_user.id for m in group.members)
    is_host = group.host_user_id == current_user.id

    members_out: list[GroupMemberResponse] = []
    if is_member:
        for m in group.members:
            wa_url: str | None = None
            if (
                m.user_id != current_user.id
                and m.user.share_whatsapp_with_group
                and m.user.whatsapp_number
            ):
                wa_url = build_whatsapp_url(
                    m.user.whatsapp_number,
                    group.airport.iata_code,
                    group.primary_locality.name,
                )
            members_out.append(
                GroupMemberResponse(
                    user_id=m.user_id,
                    display_name=m.user.display_name,
                    role=m.role,
                    passenger_count=m.passenger_count,
                    luggage_count=m.luggage_count,
                    is_ready=m.is_ready,
                    whatsapp_url=wa_url,
                )
            )

    return RideGroupResponse(
        id=group.id,
        airport_iata=group.airport.iata_code,
        primary_locality_name=group.primary_locality.name,
        cluster_name=group.primary_locality.cluster.name,
        departure_datetime_utc=group.departure_datetime_utc,
        max_passengers=group.max_passengers,
        current_passengers=current_pax,
        max_luggage=group.max_luggage,
        current_luggage=current_bags,
        pickup_point=group.pickup_point,
        estimated_total_fare=group.estimated_total_fare,
        currency_code=group.currency_code,
        cab_arranged=group.cab_arranged,
        status=group.status,
        is_member=is_member,
        is_host=is_host,
        my_join_request_status=my_join_status,
        members=members_out,
    )


@router.post(
    "/ride-groups",
    response_model=RideGroupResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new shared cab group from an active travel request",
)
def create_ride_group(
    payload: RideGroupCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> RideGroupResponse:
    """Create a ride group and add the creator as host."""
    req = db.scalar(
        select(TravelRequest)
        .options(joinedload(TravelRequest.airport))
        .where(TravelRequest.id == payload.travel_request_id)
    )
    if not req or req.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Travel request not found.",
        )
    if req.status != "active":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only active travel requests can start a group.",
        )

    group = RideGroup(
        host_user_id=current_user.id,
        airport_id=req.airport_id,
        primary_locality_id=req.locality_id,
        departure_datetime_utc=req.arrival_datetime_utc,
        max_passengers=max(payload.max_passengers, req.passenger_count),
        max_luggage=max(payload.max_luggage, req.luggage_count),
        pickup_point=payload.pickup_point.strip() or "Arrival Gate Pickup Zone",
        currency_code=req.airport.currency_code,
        status="open",
    )
    db.add(group)
    db.flush()

    host_member = GroupMember(
        group_id=group.id,
        user_id=current_user.id,
        travel_request_id=req.id,
        passenger_count=req.passenger_count,
        luggage_count=req.luggage_count,
        role="host",
    )
    db.add(host_member)
    db.commit()

    loaded = _load_group(db, group.id)
    return _serialize_group(loaded, current_user)


@router.get(
    "/ride-groups/mine",
    response_model=list[RideGroupResponse],
    summary="List ride groups the current user belongs to",
)
def list_my_ride_groups(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[RideGroupResponse]:
    """Return all ride groups where the user is an accepted member."""
    group_ids = db.scalars(
        select(GroupMember.group_id).where(GroupMember.user_id == current_user.id)
    ).all()
    if not group_ids:
        return []

    groups = db.scalars(
        select(RideGroup)
        .options(
            joinedload(RideGroup.airport),
            joinedload(RideGroup.primary_locality).joinedload(
                DestinationLocality.cluster
            ),
            joinedload(RideGroup.members).joinedload(GroupMember.user),
        )
        .where(RideGroup.id.in_(group_ids))
        .order_by(RideGroup.departure_datetime_utc.desc())
    ).unique().all()
    return [_serialize_group(g, current_user) for g in groups]


@router.get(
    "/ride-groups/{group_id}",
    response_model=RideGroupResponse,
    summary="Get ride group details",
)
def get_ride_group(
    group_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> RideGroupResponse:
    """Return ride group details; members & WhatsApp links are only visible to accepted members."""
    group = _load_group(db, group_id)
    if not group:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ride group not found.",
        )

    existing_jr = db.scalar(
        select(JoinRequest).where(
            JoinRequest.group_id == group.id,
            JoinRequest.requester_user_id == current_user.id,
        )
    )
    return _serialize_group(
        group,
        current_user,
        my_join_status=existing_jr.status if existing_jr else None,
    )


@router.post(
    "/ride-groups/{group_id}/join-requests",
    response_model=JoinRequestResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Request to join an open ride group",
)
def request_to_join(
    group_id: UUID,
    payload: JoinRequestCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> JoinRequestResponse:
    """Submit a join request for an open ride group."""
    group = _load_group(db, group_id)
    if not group or group.status != "open":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This ride group is not open for new members.",
        )

    if any(m.user_id == current_user.id for m in group.members):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You are already a member of this group.",
        )

    req = db.get(TravelRequest, payload.travel_request_id)
    if not req or req.user_id != current_user.id or req.status != "active":
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Active travel request not found.",
        )

    current_pax = sum(m.passenger_count for m in group.members)
    current_bags = sum(m.luggage_count for m in group.members)
    if (
        current_pax + req.passenger_count > group.max_passengers
        or current_bags + req.luggage_count > group.max_luggage
    ):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Not enough seats or luggage space left in this group.",
        )

    existing_jr = db.scalar(
        select(JoinRequest).where(
            JoinRequest.group_id == group.id,
            JoinRequest.requester_user_id == current_user.id,
        )
    )
    if existing_jr:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"You already have a {existing_jr.status} request for this group.",
        )

    jr = JoinRequest(
        group_id=group.id,
        requester_user_id=current_user.id,
        travel_request_id=req.id,
        message=payload.message.strip() if payload.message else None,
        status="pending",
    )
    db.add(jr)
    db.commit()
    db.refresh(jr)

    return JoinRequestResponse(
        id=jr.id,
        group_id=jr.group_id,
        requester_display_name=current_user.display_name,
        passenger_count=req.passenger_count,
        luggage_count=req.luggage_count,
        message=jr.message,
        status=jr.status,
        created_at=jr.created_at,
    )


@router.get(
    "/ride-groups/{group_id}/join-requests",
    response_model=list[JoinRequestResponse],
    summary="List join requests for a group (host only)",
)
def list_join_requests(
    group_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[JoinRequestResponse]:
    """Return pending/reviewed join requests for the group host."""
    group = db.get(RideGroup, group_id)
    if not group or group.host_user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the group host can view join requests.",
        )

    rows = db.scalars(
        select(JoinRequest)
        .options(
            joinedload(JoinRequest.requester),
            joinedload(JoinRequest.travel_request),
        )
        .where(JoinRequest.group_id == group_id)
        .order_by(JoinRequest.created_at.desc())
    ).all()

    return [
        JoinRequestResponse(
            id=jr.id,
            group_id=jr.group_id,
            requester_display_name=jr.requester.display_name,
            passenger_count=jr.travel_request.passenger_count,
            luggage_count=jr.travel_request.luggage_count,
            message=jr.message,
            status=jr.status,
            created_at=jr.created_at,
        )
        for jr in rows
    ]


@router.post(
    "/join-requests/{request_id}/respond",
    response_model=JoinRequestResponse,
    summary="Accept or reject a join request (host only)",
)
def respond_to_join_request(
    request_id: UUID,
    payload: JoinRequestRespond,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> JoinRequestResponse:
    """Accept or reject a pending join request with capacity validation."""
    jr = db.scalar(
        select(JoinRequest)
        .options(
            joinedload(JoinRequest.requester),
            joinedload(JoinRequest.travel_request),
        )
        .where(JoinRequest.id == request_id)
    )
    if not jr:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Join request not found.",
        )

    group = _load_group(db, jr.group_id)
    if not group or group.host_user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the group host can respond to join requests.",
        )
    if jr.status != "pending":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This join request has already been reviewed.",
        )

    jr.reviewed_at = datetime.now(timezone.utc)

    if payload.action == "reject":
        jr.status = "rejected"
        db.add(jr)
        db.commit()
    else:
        current_pax = sum(m.passenger_count for m in group.members)
        current_bags = sum(m.luggage_count for m in group.members)
        req_pax = jr.travel_request.passenger_count
        req_bags = jr.travel_request.luggage_count

        if (
            current_pax + req_pax > group.max_passengers
            or current_bags + req_bags > group.max_luggage
        ):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Cannot accept: group capacity would be exceeded.",
            )

        jr.status = "accepted"
        member = GroupMember(
            group_id=group.id,
            user_id=jr.requester_user_id,
            travel_request_id=jr.travel_request_id,
            passenger_count=req_pax,
            luggage_count=req_bags,
            role="member",
        )
        db.add(member)
        if current_pax + req_pax >= group.max_passengers:
            group.status = "full"
            db.add(group)
        db.add(jr)
        db.commit()

    return JoinRequestResponse(
        id=jr.id,
        group_id=jr.group_id,
        requester_display_name=jr.requester.display_name,
        passenger_count=jr.travel_request.passenger_count,
        luggage_count=jr.travel_request.luggage_count,
        message=jr.message,
        status=jr.status,
        created_at=jr.created_at,
    )


@router.post(
    "/ride-groups/{group_id}/leave",
    summary="Leave a ride group",
)
def leave_ride_group(
    group_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, str]:
    """Remove the current user from the group (cancels group if host leaves)."""
    group = _load_group(db, group_id)
    if not group:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ride group not found.",
        )

    member = next((m for m in group.members if m.user_id == current_user.id), None)
    if not member:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You are not a member of this group.",
        )

    if group.host_user_id == current_user.id:
        group.status = "cancelled"
        db.add(group)
    else:
        db.delete(member)
        if group.status == "full":
            group.status = "open"
            db.add(group)

    db.commit()
    return {"message": "Left ride group."}
