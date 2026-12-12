from datetime import date, time
from uuid import UUID

from pydantic import BaseModel

from app.modules.groups.schemas import RideGroupSummary
from app.modules.trips.schemas import TravelRequestResponse


class MatchedPassengerResponse(BaseModel):
    """Privacy-safe match card (never exposes email, full name, or phone)."""

    travel_request_id: UUID
    display_name: str
    locality_name: str
    cluster_name: str
    arrival_date: date
    arrival_time: time
    passenger_count: int
    luggage_count: int
    max_wait_minutes: int
    compatibility_score: int
    match_reasons: list[str]
    whatsapp_url: str | None = None


class MatchListResponse(BaseModel):
    """Matching results for a specific travel request."""

    request: TravelRequestResponse
    matches: list[MatchedPassengerResponse]
    open_groups: list[RideGroupSummary] = []
