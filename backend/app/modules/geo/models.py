from datetime import datetime, time, timezone
from uuid import UUID, uuid4

from sqlalchemy import (
    Boolean,
    DateTime,
    Float,
    ForeignKey,
    SmallInteger,
    String,
    Time,
    UniqueConstraint,
    Uuid,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


def utc_now() -> datetime:
    """Return current UTC timestamp."""
    return datetime.now(timezone.utc)


class Airport(Base):
    """Supported airport (e.g. HYD)."""

    __tablename__ = "airports"

    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4)
    iata_code: Mapped[str] = mapped_column(
        String(3), unique=True, index=True, nullable=False
    )
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    city: Mapped[str] = mapped_column(String(80), nullable=False)
    country_code: Mapped[str] = mapped_column(String(2), nullable=False)
    timezone: Mapped[str] = mapped_column(String(64), nullable=False)
    currency_code: Mapped[str] = mapped_column(String(3), nullable=False)
    latitude: Mapped[float | None] = mapped_column(Float, nullable=True)
    longitude: Mapped[float | None] = mapped_column(Float, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    clusters: Mapped[list["DestinationCluster"]] = relationship(
        back_populates="airport", cascade="all, delete-orphan"
    )
    localities: Mapped[list["DestinationLocality"]] = relationship(
        back_populates="airport", cascade="all, delete-orphan"
    )


class DestinationCluster(Base):
    """Logical direction/corridor cluster from an airport (e.g. West IT Corridor)."""

    __tablename__ = "destination_clusters"
    __table_args__ = (
        UniqueConstraint("airport_id", "slug", name="uq_cluster_airport_slug"),
    )

    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4)
    airport_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("airports.id", ondelete="CASCADE"), nullable=False, index=True
    )
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    slug: Mapped[str] = mapped_column(String(100), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    airport: Mapped[Airport] = relationship(back_populates="clusters")
    localities: Mapped[list["DestinationLocality"]] = relationship(
        back_populates="cluster", cascade="all, delete-orphan"
    )


class DestinationLocality(Base):
    """Specific destination area/locality (e.g. Gachibowli, HITEC City)."""

    __tablename__ = "destination_localities"
    __table_args__ = (
        UniqueConstraint("airport_id", "name", name="uq_locality_airport_name"),
    )

    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4)
    airport_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("airports.id", ondelete="CASCADE"), nullable=False, index=True
    )
    cluster_id: Mapped[UUID] = mapped_column(
        Uuid,
        ForeignKey("destination_clusters.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    name: Mapped[str] = mapped_column(String(120), nullable=False, index=True)
    is_popular: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    latitude: Mapped[float | None] = mapped_column(Float, nullable=True)
    longitude: Mapped[float | None] = mapped_column(Float, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    airport: Mapped[Airport] = relationship(back_populates="localities")
    cluster: Mapped[DestinationCluster] = relationship(back_populates="localities")


class ClusterCompatibility(Base):
    """Compatibility score between two destination clusters for cab sharing."""

    __tablename__ = "cluster_compatibility"
    __table_args__ = (
        UniqueConstraint(
            "airport_id",
            "cluster_a_id",
            "cluster_b_id",
            name="uq_cluster_compatibility_pair",
        ),
    )

    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4)
    airport_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("airports.id", ondelete="CASCADE"), nullable=False, index=True
    )
    cluster_a_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("destination_clusters.id", ondelete="CASCADE"), nullable=False
    )
    cluster_b_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("destination_clusters.id", ondelete="CASCADE"), nullable=False
    )
    compatibility_score: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    is_bidirectional: Mapped[bool] = mapped_column(
        Boolean, default=True, nullable=False
    )


class Airline(Base):
    """Airline carrier directory (e.g. 6E IndiGo, AI Air India)."""

    __tablename__ = "airlines"

    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4)
    iata_code: Mapped[str] = mapped_column(
        String(3), unique=True, index=True, nullable=False
    )
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)


class FlightSchedule(Base):
    """Seeded/extensible scheduled arrival directory for zero-cost flight lookup."""

    __tablename__ = "flight_schedules"
    __table_args__ = (
        UniqueConstraint(
            "airline_id",
            "flight_number",
            "airport_id",
            name="uq_flight_schedule_airline_num_airport",
        ),
    )

    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4)
    airline_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("airlines.id", ondelete="CASCADE"), nullable=False, index=True
    )
    airport_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("airports.id", ondelete="CASCADE"), nullable=False, index=True
    )
    flight_number: Mapped[str] = mapped_column(String(16), nullable=False, index=True)
    origin_iata: Mapped[str | None] = mapped_column(String(3), nullable=True)
    scheduled_arrival_time: Mapped[time] = mapped_column(Time, nullable=False)
    source: Mapped[str] = mapped_column(String(30), default="seeded", nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False
    )

    airline: Mapped[Airline] = relationship()
    airport: Mapped[Airport] = relationship()
