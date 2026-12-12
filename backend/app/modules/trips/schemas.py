from datetime import date, datetime, time
from uuid import UUID

from pydantic import BaseModel, Field


class TravelRequestCreate(BaseModel):
    """Payload to create a passenger arrival and destination request."""

    airport_id: UUID
    locality_id: UUID
    arrival_date: date
    airline_code: str | None = Field(default=None, min_length=2, max_length=3)
    flight_number: str | None = Field(default=None, max_length=16)
    arrival_time: time | None = None
    passenger_count: int = Field(default=1, ge=1, le=4)
    luggage_count: int = Field(default=1, ge=0, le=6)
    max_wait_minutes: int = Field(default=45, ge=15, le=120)


class TravelRequestUpdate(BaseModel):
    """Editable fields on an active travel request."""

    locality_id: UUID | None = None
    arrival_date: date | None = None
    arrival_time: time | None = None
    passenger_count: int | None = Field(default=None, ge=1, le=4)
    luggage_count: int | None = Field(default=None, ge=0, le=6)
    max_wait_minutes: int | None = Field(default=None, ge=15, le=120)


class TravelRequestResponse(BaseModel):
    """Travel request details returned to its owner."""

    id: UUID
    airport_id: UUID
    airport_iata: str
    airport_city: str
    locality_id: UUID
    locality_name: str
    cluster_name: str
    airline_code: str | None
    flight_number: str | None
    arrival_date: date
    arrival_time: time
    arrival_datetime_utc: datetime
    passenger_count: int
    luggage_count: int
    max_wait_minutes: int
    status: str
    match_count: int = 0
    created_at: datetime
