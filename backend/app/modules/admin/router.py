from datetime import datetime, timezone
from uuid import UUID
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.modules.admin.schemas import (
    AdminStatsResponse,
    AdminTravelRequestItem,
    AdminUserItem,
    SuspendUserRequest,
)
from app.modules.auth.dependencies import require_admin
from app.modules.geo.models import Airport, DestinationLocality
from app.modules.trips.models import TravelRequest
from app.modules.users.models import User

router = APIRouter(prefix="/admin", tags=["admin"])
IST_TZ = ZoneInfo("Asia/Kolkata")


@router.get("/stats", response_model=AdminStatsResponse, summary="Get platform stats")
def get_admin_stats(
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> AdminStatsResponse:
    """Return user sign-ups (total & today IST), arrival counts, and geo counts."""
    users = db.scalars(select(User).where(User.deleted_at.is_(None))).all()
    today_ist = datetime.now(IST_TZ).date()

    signed_up_today = 0
    for u in users:
        created = u.created_at
        if created.tzinfo is None:
            created = created.replace(tzinfo=timezone.utc)
        if created.astimezone(IST_TZ).date() == today_ist:
            signed_up_today += 1

    active_reqs = db.scalar(
        select(func.count(TravelRequest.id)).where(TravelRequest.status == "active")
    ) or 0
    matched_reqs = db.scalar(
        select(func.count(TravelRequest.id)).where(TravelRequest.status == "matched")
    ) or 0
    total_airports = db.scalar(
        select(func.count(Airport.id)).where(Airport.is_active.is_(True))
    ) or 0
    total_localities = db.scalar(
        select(func.count(DestinationLocality.id)).where(
            DestinationLocality.is_active.is_(True)
        )
    ) or 0

    return AdminStatsResponse(
        total_users=len(users),
        signed_up_today_ist=signed_up_today,
        active_travel_requests=active_reqs,
        matched_travel_requests=matched_reqs,
        total_airports=total_airports,
        total_localities=total_localities,
    )


@router.get("/users", response_model=list[AdminUserItem], summary="List registered users")
def list_admin_users(
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> list[AdminUserItem]:
    """Return all non-deleted users ordered by newest first."""
    users = db.scalars(
        select(User)
        .where(User.deleted_at.is_(None))
        .order_by(User.created_at.desc())
    ).all()
    return [AdminUserItem.model_validate(u) for u in users]


@router.patch(
    "/users/{user_id}/suspend",
    response_model=AdminUserItem,
    summary="Suspend or unsuspend a user",
)
def set_user_suspension(
    user_id: UUID,
    payload: SuspendUserRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> AdminUserItem:
    """Suspend or unsuspend a user account."""
    if user_id == admin.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot suspend your own admin account.",
        )
    user = db.get(User, user_id)
    if not user or user.deleted_at is not None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found.",
        )
    user.is_suspended = payload.is_suspended
    db.add(user)
    db.commit()
    db.refresh(user)
    return AdminUserItem.model_validate(user)


@router.get(
    "/travel-requests",
    response_model=list[AdminTravelRequestItem],
    summary="List recent posted arrivals",
)
def list_admin_travel_requests(
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> list[AdminTravelRequestItem]:
    """Return recent travel requests across all users."""
    rows = db.scalars(
        select(TravelRequest)
        .options(
            joinedload(TravelRequest.user),
            joinedload(TravelRequest.airport),
            joinedload(TravelRequest.locality),
        )
        .order_by(TravelRequest.created_at.desc())
        .limit(100)
    ).all()
    return [
        AdminTravelRequestItem(
            id=r.id,
            user_display_name=r.user.display_name,
            user_email=r.user.email,
            airport_iata=r.airport.iata_code,
            locality_name=r.locality.name,
            arrival_date=r.arrival_date,
            arrival_time=r.arrival_time,
            passenger_count=r.passenger_count,
            luggage_count=r.luggage_count,
            max_wait_minutes=r.max_wait_minutes,
            status=r.status,
            created_at=r.created_at,
        )
        for r in rows
    ]
