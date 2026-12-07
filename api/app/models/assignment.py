import uuid
from datetime import datetime

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    ForeignKeyConstraint,
    UniqueConstraint,
    func,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.core.db import Base


class Assignment(Base):
    """One pair of the draw (RG11): giver offers to receiver. Read only by R22 (RG12)."""

    __tablename__ = "assignments"
    __table_args__ = (
        UniqueConstraint("group_id", "receiver_id", name="assignments_receiver_once"),
        CheckConstraint("giver_id <> receiver_id", name="assignments_no_self"),
        ForeignKeyConstraint(
            ["group_id", "giver_id"],
            ["group_members.group_id", "group_members.user_id"],
            ondelete="CASCADE",
            name="assignments_giver_member",
        ),
        ForeignKeyConstraint(
            ["group_id", "receiver_id"],
            ["group_members.group_id", "group_members.user_id"],
            ondelete="CASCADE",
            name="assignments_receiver_member",
        ),
    )

    group_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True)
    giver_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True)
    receiver_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
