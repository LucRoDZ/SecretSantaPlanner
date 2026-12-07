import uuid
from datetime import date, datetime
from typing import TYPE_CHECKING

from sqlalchemy import (
    CheckConstraint,
    Date,
    DateTime,
    Enum,
    ForeignKey,
    Integer,
    String,
    func,
    text,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.db import Base

if TYPE_CHECKING:
    from app.models.member import GroupMember

THEMES = ("red", "pine", "graphite")
GROUP_STATUSES = ("open", "drawn")


class Group(Base):
    __tablename__ = "groups"
    __table_args__ = (
        CheckConstraint("char_length(name) >= 2", name="groups_name_length"),
        CheckConstraint("budget_max BETWEEN 1 AND 100000", name="groups_budget_max_range"),
        CheckConstraint("budget_min BETWEEN 1 AND 100000", name="groups_budget_min_range"),
        CheckConstraint("budget_min <= budget_max", name="groups_budget_order"),
        CheckConstraint("theme IN ('red', 'pine', 'graphite')", name="groups_theme"),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, server_default=text("gen_random_uuid()")
    )
    admin_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id"))
    name: Mapped[str] = mapped_column(String(60))
    description: Mapped[str | None] = mapped_column(String(280))
    budget_min: Mapped[int | None] = mapped_column(Integer)
    budget_max: Mapped[int | None] = mapped_column(Integer)
    currency: Mapped[str] = mapped_column(String(3), server_default="EUR")
    exchange_date: Mapped[date | None] = mapped_column(Date)
    theme: Mapped[str] = mapped_column(String(12), server_default="red")
    invite_code: Mapped[str] = mapped_column(String(16), unique=True)
    status: Mapped[str] = mapped_column(
        Enum(*GROUP_STATUSES, name="group_status", create_type=False), server_default="open"
    )
    drawn_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    draw_cancelled_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    # Ordered by joined_at: the first member is the oldest (RG18 transfer, display order).
    members: Mapped[list["GroupMember"]] = relationship(
        back_populates="group",
        order_by="GroupMember.joined_at",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )
