import json
from datetime import time
from pathlib import Path

from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.modules.geo.models import (
    Airline,
    Airport,
    ClusterCompatibility,
    DestinationCluster,
    DestinationLocality,
    FlightSchedule,
)

DATA_DIR = Path(__file__).resolve().parent / "data"
CITIES_DIR = DATA_DIR / "cities"
AIRLINES_FILE = DATA_DIR / "airlines.json"


class AirlineSeedSchema(BaseModel):
    iata_code: str = Field(min_length=2, max_length=3)
    name: str


class AreaSeedSchema(BaseModel):
    name: str
    is_popular: bool = False
    latitude: float | None = None
    longitude: float | None = None


class ZoneSeedSchema(BaseModel):
    slug: str
    name: str
    areas: list[AreaSeedSchema]


class CompatibilitySeedSchema(BaseModel):
    zone_a: str
    zone_b: str
    score: int = Field(ge=1, le=100)
    bidirectional: bool = True


class FlightSeedSchema(BaseModel):
    airline_code: str
    flight_number: str
    origin_iata: str | None = None
    arrival_time: str  # "HH:MM"


class AirportSeedSchema(BaseModel):
    iata_code: str = Field(min_length=3, max_length=3)
    name: str
    city: str
    country_code: str = Field(min_length=2, max_length=2)
    timezone: str
    currency_code: str = Field(min_length=3, max_length=3)
    latitude: float | None = None
    longitude: float | None = None


class CitySeedSchema(BaseModel):
    """Standard schema for each city JSON file in data/cities/<iata>.json."""

    airport: AirportSeedSchema
    zones: list[ZoneSeedSchema]
    compatibility: list[CompatibilitySeedSchema] = []
    sample_flights: list[FlightSeedSchema] = []


def _seed_city(
    db: Session,
    city_data: CitySeedSchema,
    airlines_by_code: dict[str, Airline],
) -> None:
    ap_spec = city_data.airport
    airport = db.scalar(
        select(Airport).where(Airport.iata_code == ap_spec.iata_code)
    )
    if not airport:
        airport = Airport(**ap_spec.model_dump(), is_active=True)
        db.add(airport)
        db.flush()
    else:
        for field, val in ap_spec.model_dump().items():
            setattr(airport, field, val)
        airport.is_active = True
        db.add(airport)

    clusters_by_slug: dict[str, DestinationCluster] = {}
    active_zone_slugs: set[str] = set()
    active_area_names: set[str] = set()

    for zone in city_data.zones:
        active_zone_slugs.add(zone.slug)
        cluster = db.scalar(
            select(DestinationCluster).where(
                DestinationCluster.airport_id == airport.id,
                DestinationCluster.slug == zone.slug,
            )
        )
        if not cluster:
            cluster = DestinationCluster(
                airport_id=airport.id,
                slug=zone.slug,
                name=zone.name,
                is_active=True,
            )
            db.add(cluster)
            db.flush()
        else:
            cluster.name = zone.name
            cluster.is_active = True
            db.add(cluster)
        clusters_by_slug[zone.slug] = cluster

        for area in zone.areas:
            active_area_names.add(area.name)
            loc = db.scalar(
                select(DestinationLocality).where(
                    DestinationLocality.airport_id == airport.id,
                    DestinationLocality.name == area.name,
                )
            )
            if not loc:
                db.add(
                    DestinationLocality(
                        airport_id=airport.id,
                        cluster_id=cluster.id,
                        name=area.name,
                        is_popular=area.is_popular,
                        latitude=area.latitude,
                        longitude=area.longitude,
                        is_active=True,
                    )
                )
            else:
                loc.cluster_id = cluster.id
                loc.is_popular = area.is_popular
                loc.latitude = area.latitude
                loc.longitude = area.longitude
                loc.is_active = True
                db.add(loc)

    # Deactivate legacy zones/areas removed from JSON
    for c in db.scalars(
        select(DestinationCluster).where(DestinationCluster.airport_id == airport.id)
    ).all():
        if c.slug not in active_zone_slugs:
            c.is_active = False
            db.add(c)

    for loc in db.scalars(
        select(DestinationLocality).where(DestinationLocality.airport_id == airport.id)
    ).all():
        if loc.name not in active_area_names:
            loc.is_active = False
            db.add(loc)

    for pair in city_data.compatibility:
        c_a = clusters_by_slug[pair.zone_a].id
        c_b = clusters_by_slug[pair.zone_b].id
        existing_pair = db.scalar(
            select(ClusterCompatibility).where(
                ClusterCompatibility.airport_id == airport.id,
                ClusterCompatibility.cluster_a_id == c_a,
                ClusterCompatibility.cluster_b_id == c_b,
            )
        )
        if not existing_pair:
            db.add(
                ClusterCompatibility(
                    airport_id=airport.id,
                    cluster_a_id=c_a,
                    cluster_b_id=c_b,
                    compatibility_score=pair.score,
                    is_bidirectional=pair.bidirectional,
                )
            )

    for fl in city_data.sample_flights:
        airline = airlines_by_code.get(fl.airline_code)
        if not airline:
            continue
        hh, mm = (int(part) for part in fl.arrival_time.split(":"))
        existing_flight = db.scalar(
            select(FlightSchedule).where(
                FlightSchedule.airline_id == airline.id,
                FlightSchedule.flight_number == fl.flight_number,
                FlightSchedule.airport_id == airport.id,
            )
        )
        if not existing_flight:
            db.add(
                FlightSchedule(
                    airline_id=airline.id,
                    airport_id=airport.id,
                    flight_number=fl.flight_number,
                    origin_iata=fl.origin_iata,
                    scheduled_arrival_time=time(hh, mm),
                    source="seeded",
                )
            )


def seed_pilot_data(db: Session) -> None:
    """Load airlines.json and all cities/*.json files and seed them idempotently."""
    raw_airlines = json.loads(AIRLINES_FILE.read_text(encoding="utf-8"))
    airlines_by_code: dict[str, Airline] = {}
    for item in raw_airlines:
        spec = AirlineSeedSchema.model_validate(item)
        airline = db.scalar(select(Airline).where(Airline.iata_code == spec.iata_code))
        if not airline:
            airline = Airline(
                iata_code=spec.iata_code,
                name=spec.name,
                is_active=True,
            )
            db.add(airline)
            db.flush()
        airlines_by_code[spec.iata_code] = airline

    for city_file in sorted(CITIES_DIR.glob("*.json")):
        raw_city = json.loads(city_file.read_text(encoding="utf-8"))
        city_data = CitySeedSchema.model_validate(raw_city)
        _seed_city(db, city_data, airlines_by_code)

    db.commit()


seed_hyd_data = seed_pilot_data
