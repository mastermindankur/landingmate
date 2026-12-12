from datetime import date, time
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class AirportResponse(BaseModel):
    """Public airport metadata."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    iata_code: str
    name: str
    city: str
    country_code: str
    timezone: str
    currency_code: str
    latitude: float | None
    longitude: float | None


class ClusterResponse(BaseModel):
    """Top-level zone/region for an airport (e.g. South Delhi, Gurgaon, Noida)."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    airport_id: UUID
    name: str
    slug: str


class LocalityResponse(BaseModel):
    """Destination area/locality with its direction cluster."""

    id: UUID
    airport_id: UUID
    cluster_id: UUID
    cluster_name: str
    name: str
    is_popular: bool
    latitude: float | None
    longitude: float | None


class AirlineResponse(BaseModel):
    """Active airline carrier."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    iata_code: str
    name: str


class FlightLookupResponse(BaseModel):
    """Result of looking up scheduled arrival time by airline, flight number, and date."""

    found: bool
    airline_code: str
    flight_number: str
    arrival_date: date
    scheduled_arrival_time: time | None = None
    origin_iata: str | None = None
    source: str
    message: str
