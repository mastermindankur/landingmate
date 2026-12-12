from datetime import datetime, timezone
from uuid import UUID, uuid4

from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Integer,
    SmallInteger,
    String,
    UniqueConstraint,
    Uuid,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.modules.geo.models import Airport, DestinationLocality
from app.modules.trips.models import TravelRequest
from app.modules.users.models import User


def utc_now() -> datetime:
    """Return current UTC timestamp."""
    return datetime.now(timezone.utc)


class RideGroup(Base):
    """Shared cab group formed by passengers arriving around the same time."""

    __tablename__ = "ride_groups"

    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4)
    host_user_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    airport_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("airports.id", ondelete="CASCADE"), nullable=False, index=True
    )
    primary_locality_id: Mapped[UUID] = mapped_column(
        Uuid,
        ForeignKey("destination_localities.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    departure_datetime_utc: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, index=True
    )
    max_passengers: Mapped[int] = mapped_column(SmallInteger, default=4, nullable=False)
    max_luggage: Mapped[int] = mapped_column(SmallInteger, default=4, nullable=False)
    pickup_point: Mapped[str | None] = mapped_column(
        String(120), default="Arrival Gate Pickup Zone", nullable=True
    )
    estimated_total_fare: Mapped[int | None] = mapped_column(Integer, nullable=True)
    currency_code: Mapped[str] = mapped_column(String(3), default="INR", nullable=False)
    cab_arranged: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    status: Mapped[str] = mapped_column(String(20), default="open", nullable=False, index=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False
    )

    host: Mapped[User] = relationship()
    airport: Mapped[Airport] = relationship()
    primary_locality: Mapped[DestinationLocality] = relationship()
    members: Mapped[list["GroupMember"]] = relationship(
        back_populates="group", cascade="all, delete-orphan"
    )
    join_requests: Mapped[list["JoinRequest"]] = relationship(
        back_populates="group", cascade="all, delete-orphan"
    )


class GroupMember(Base):
    """Accepted member of a RideGroup."""

    __tablename__ = "group_members"
    __table_args__ = (
        UniqueConstraint("group_id", "user_id", name="uq_group_member_user"),
    )

    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4)
    group_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("ride_groups.id", ondelete="CASCADE"), nullable=False, index=True
    )
    user_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    travel_request_id: Mapped[UUID | None] = mapped_column(
        Uuid, ForeignKey("travel_requests.id", ondelete="SET NULL"), nullable=True
    )
    passenger_count: Mapped[int] = mapped_column(SmallInteger, default=1, nullable=False)
    luggage_count: Mapped[int] = mapped_column(SmallInteger, default=1, nullable=False)
    is_ready: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    role: Mapped[str] = mapped_column(String(20), default="member", nullable=False)
    joined_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, nullable=False
    )

    group: Mapped[RideGroup] = relationship(back_populates="members")
    user: Mapped[User] = relationship()
    travel_request: Mapped[TravelRequest | None] = relationship()


class JoinRequest(Base):
    """Pending/reviewed request from a passenger to join a RideGroup."""

    __tablename__ = "join_requests"
    __table_args__ = (
        UniqueConstraint(
            "group_id", "requester_user_id", name="uq_join_request_group_user"
        ),
    )

    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4)
    group_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("ride_groups.id", ondelete="CASCADE"), nullable=False, index=True
    )
    requester_user_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    travel_request_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("travel_requests.id", ondelete="CASCADE"), nullable=False
    )
    message: Mapped[str | None] = mapped_column(String(240), nullable=True)
    status: Mapped[str] = mapped_column(String(20), default="pending", nullable=False, index=True)
    reviewed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, nullable=False
    )

    group: Mapped[RideGroup] = relationship(back_populates="join_requests")
    requester: Mapped[User] = relationship()
    travel_request: Mapped[TravelRequest] = relationship()
