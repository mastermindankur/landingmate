from datetime import date, datetime, time
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class AdminStatsResponse(BaseModel):
    """High-level platform usage metrics for the admin dashboard."""

    total_users: int
    signed_up_today_ist: int
    active_travel_requests: int
    matched_travel_requests: int
    total_airports: int
    total_localities: int


class AdminUserItem(BaseModel):
    """User summary visible to administrators."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    email: str
    display_name: str
    first_name: str
    role: str
    is_active: bool
    is_suspended: bool
    created_at: datetime


class SuspendUserRequest(BaseModel):
    """Toggle suspension status for a user."""

    is_suspended: bool


class AdminTravelRequestItem(BaseModel):
    """Travel request summary visible to administrators."""

    id: UUID
    user_display_name: str
    user_email: str
    airport_iata: str
    locality_name: str
    arrival_date: date
    arrival_time: time
    passenger_count: int
    luggage_count: int
    max_wait_minutes: int
    status: str
    created_at: datetime
