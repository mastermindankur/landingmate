from datetime import date
from uuid import UUID

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.modules.geo.flight_provider import LocalDirectoryFlightProvider
from app.modules.geo.models import (
    Airline,
    Airport,
    DestinationCluster,
    DestinationLocality,
)
from app.modules.geo.schemas import (
    AirlineResponse,
    AirportResponse,
    ClusterResponse,
    FlightLookupResponse,
    LocalityResponse,
)

router = APIRouter(tags=["geo"])
_flight_provider = LocalDirectoryFlightProvider()


@router.get("/airports", response_model=list[AirportResponse], summary="List active airports")
def list_airports(db: Session = Depends(get_db)) -> list[AirportResponse]:
    """Return all active airports ordered by IATA code."""
    airports = db.scalars(
        select(Airport).where(Airport.is_active.is_(True)).order_by(Airport.iata_code)
    ).all()
    return [AirportResponse.model_validate(a) for a in airports]


@router.get(
    "/airports/{airport_id}/clusters",
    response_model=list[ClusterResponse],
    summary="List top-level destination zones for an airport",
)
def list_airport_clusters(
    airport_id: UUID,
    db: Session = Depends(get_db),
) -> list[ClusterResponse]:
    """Return active top-level zones/regions for an airport."""
    clusters = db.scalars(
        select(DestinationCluster)
        .where(
            DestinationCluster.airport_id == airport_id,
            DestinationCluster.is_active.is_(True),
        )
        .order_by(DestinationCluster.name.asc())
    ).all()
    return [ClusterResponse.model_validate(c) for c in clusters]


@router.get(
    "/airports/{airport_id}/localities",
    response_model=list[LocalityResponse],
    summary="List or search destination localities for an airport",
)
def list_airport_localities(
    airport_id: UUID,
    cluster_id: UUID | None = Query(default=None),
    q: str | None = Query(default=None, max_length=80),
    db: Session = Depends(get_db),
) -> list[LocalityResponse]:
    """Return active destination localities (popular areas first) for the selected airport."""
    stmt = (
        select(DestinationLocality)
        .options(joinedload(DestinationLocality.cluster))
        .where(
            DestinationLocality.airport_id == airport_id,
            DestinationLocality.is_active.is_(True),
        )
    )
    if cluster_id is not None:
        stmt = stmt.where(DestinationLocality.cluster_id == cluster_id)
    if q and q.strip():
        stmt = stmt.where(DestinationLocality.name.ilike(f"%{q.strip()}%"))

    stmt = stmt.order_by(DestinationLocality.is_popular.desc(), DestinationLocality.name.asc())
    localities = db.scalars(stmt).all()

    return [
        LocalityResponse(
            id=loc.id,
            airport_id=loc.airport_id,
            cluster_id=loc.cluster_id,
            cluster_name=loc.cluster.name,
            name=loc.name,
            is_popular=loc.is_popular,
            latitude=loc.latitude,
            longitude=loc.longitude,
        )
        for loc in localities
    ]


@router.get("/airlines", response_model=list[AirlineResponse], summary="List active airlines")
def list_airlines(db: Session = Depends(get_db)) -> list[AirlineResponse]:
    """Return active airlines for flight selection."""
    airlines = db.scalars(
        select(Airline).where(Airline.is_active.is_(True)).order_by(Airline.name)
    ).all()
    return [AirlineResponse.model_validate(a) for a in airlines]


@router.get(
    "/flights/lookup",
    response_model=FlightLookupResponse,
    summary="Lookup scheduled arrival time by airline, flight number, and date",
)
def lookup_flight(
    airport_id: UUID = Query(...),
    airline_code: str = Query(..., min_length=2, max_length=3),
    flight_number: str = Query(..., min_length=1, max_length=16),
    arrival_date: date = Query(...),
    db: Session = Depends(get_db),
) -> FlightLookupResponse:
    """Resolve scheduled arrival time from our local directory (extensible to live APIs)."""
    return _flight_provider.lookup(
        db=db,
        airport_id=airport_id,
        airline_code=airline_code,
        flight_number=flight_number,
        arrival_date=arrival_date,
    )
