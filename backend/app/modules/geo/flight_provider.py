import re
from datetime import date
from typing import Protocol
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.modules.geo.models import Airline, FlightSchedule
from app.modules.geo.schemas import FlightLookupResponse


def normalize_flight_number(raw_flight_number: str, airline_code: str) -> str:
    """Strip whitespace/hyphens and optional leading airline code (e.g. '6E-532' -> '532')."""
    cleaned = re.sub(r"[\s\-]", "", raw_flight_number.strip().upper())
    prefix = airline_code.strip().upper()
    if cleaned.startswith(prefix) and len(cleaned) > len(prefix):
        cleaned = cleaned[len(prefix) :]
    return cleaned


class FlightScheduleProvider(Protocol):
    """Abstraction so a live external flight API can be plugged in later without rewriting callers."""

    def lookup(
        self,
        db: Session,
        airport_id: UUID,
        airline_code: str,
        flight_number: str,
        arrival_date: date,
    ) -> FlightLookupResponse: ...


class LocalDirectoryFlightProvider:
    """Zero-cost flight schedule lookup backed by our local seeded/confirmed directory."""

    def lookup(
        self,
        db: Session,
        airport_id: UUID,
        airline_code: str,
        flight_number: str,
        arrival_date: date,
    ) -> FlightLookupResponse:
        code = airline_code.strip().upper()
        num = normalize_flight_number(flight_number, code)

        airline = db.scalar(select(Airline).where(Airline.iata_code == code))
        if not airline:
            return FlightLookupResponse(
                found=False,
                airline_code=code,
                flight_number=num,
                arrival_date=arrival_date,
                source="manual_required",
                message="Airline not found in directory. Please enter your arrival time manually.",
            )

        schedule = db.scalar(
            select(FlightSchedule).where(
                FlightSchedule.airline_id == airline.id,
                FlightSchedule.airport_id == airport_id,
                FlightSchedule.flight_number == num,
            )
        )
        if not schedule:
            return FlightLookupResponse(
                found=False,
                airline_code=code,
                flight_number=num,
                arrival_date=arrival_date,
                source="manual_required",
                message="Flight time not in local schedule yet. Enter your arrival time once below.",
            )

        return FlightLookupResponse(
            found=True,
            airline_code=code,
            flight_number=num,
            arrival_date=arrival_date,
            scheduled_arrival_time=schedule.scheduled_arrival_time,
            origin_iata=schedule.origin_iata,
            source=schedule.source,
            message=f"Estimated arrival {schedule.scheduled_arrival_time.strftime('%H:%M')} (you can adjust if delayed).",
        )
