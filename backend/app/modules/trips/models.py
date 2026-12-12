from datetime import date, datetime, time, timezone
from uuid import UUID, uuid4

from sqlalchemy import Date, DateTime, ForeignKey, SmallInteger, String, Time, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.modules.geo.models import Airport, DestinationLocality
from app.modules.users.models import User


def utc_now() -> datetime:
    """Return current UTC timestamp."""
    return datetime.now(timezone.utc)


class TravelRequest(Base):
    """Passenger arrival & destination request used for cab-sharing matching."""

    __tablename__ = "travel_requests"

    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4)
    user_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    airport_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("airports.id", ondelete="CASCADE"), nullable=False, index=True
    )
    locality_id: Mapped[UUID] = mapped_column(
        Uuid,
        ForeignKey("destination_localities.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    airline_code: Mapped[str | None] = mapped_column(String(3), nullable=True)
    flight_number: Mapped[str | None] = mapped_column(String(16), nullable=True)
    arrival_date: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    arrival_time: Mapped[time] = mapped_column(Time, nullable=False)
    arrival_datetime_utc: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, index=True
    )
    passenger_count: Mapped[int] = mapped_column(SmallInteger, default=1, nullable=False)
    luggage_count: Mapped[int] = mapped_column(SmallInteger, default=1, nullable=False)
    max_wait_minutes: Mapped[int] = mapped_column(SmallInteger, default=45, nullable=False)
    status: Mapped[str] = mapped_column(String(20), default="active", nullable=False, index=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False
    )

    user: Mapped[User] = relationship()
    airport: Mapped[Airport] = relationship()
    locality: Mapped[DestinationLocality] = relationship()
