from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, Field


class RideGroupCreate(BaseModel):
    """Create a ride group anchored to an active travel request."""

    travel_request_id: UUID
    pickup_point: str = Field(default="Arrival Gate Pickup Zone", max_length=120)
    max_passengers: int = Field(default=4, ge=2, le=6)
    max_luggage: int = Field(default=4, ge=1, le=8)


class JoinRequestCreate(BaseModel):
    """Request to join an existing ride group."""

    travel_request_id: UUID
    message: str | None = Field(default=None, max_length=240)


class JoinRequestRespond(BaseModel):
    """Host decision on a pending join request."""

    action: Literal["accept", "reject"]


class GroupMemberResponse(BaseModel):
    """Group member details (whatsapp_url only populated for accepted members)."""

    user_id: UUID
    display_name: str
    role: str
    passenger_count: int
    luggage_count: int
    is_ready: bool
    whatsapp_url: str | None = None


class RideGroupSummary(BaseModel):
    """Public/match summary of an open ride group (never exposes members or phone numbers)."""

    id: UUID
    airport_iata: str
    primary_locality_name: str
    cluster_name: str
    host_display_name: str
    departure_datetime_utc: datetime
    max_passengers: int
    current_passengers: int
    max_luggage: int
    current_luggage: int
    status: str


class RideGroupResponse(BaseModel):
    """Detailed ride group view."""

    id: UUID
    airport_iata: str
    primary_locality_name: str
    cluster_name: str
    departure_datetime_utc: datetime
    max_passengers: int
    current_passengers: int
    max_luggage: int
    current_luggage: int
    pickup_point: str | None
    estimated_total_fare: int | None
    currency_code: str
    cab_arranged: bool
    status: str
    is_member: bool
    is_host: bool
    my_join_request_status: str | None = None
    members: list[GroupMemberResponse] = []


class JoinRequestResponse(BaseModel):
    """Incoming join request visible to the group host."""

    id: UUID
    group_id: UUID
    requester_display_name: str
    passenger_count: int
    luggage_count: int
    message: str | None
    status: str
    created_at: datetime
