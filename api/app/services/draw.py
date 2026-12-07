"""The draw (section 13): one random cycle, launched under a group lock (RG10-RG12, RG15)."""

import secrets
import uuid
from datetime import UTC, datetime

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.models import Assignment, Group, GroupMember, User
from app.schemas.group import MIN_DRAW_MEMBERS, Reveal, RevealReceiver
from app.services.access import get_group_as_admin, get_group_as_member, get_membership, lock_group
from app.services.avatars import avatar_url
from app.services.group_errors import (
    group_drawn,
    group_not_drawn,
    group_not_found,
    not_enough_members,
)


class NotEnoughMembers(Exception):
    """Fewer than 3 members: no valid cycle exists (RG10)."""


def draw_cycle(member_ids: list[uuid.UUID]) -> dict[uuid.UUID, uuid.UUID]:
    """{giver: receiver} forming a single cycle over a shuffled order."""
    if len(member_ids) < MIN_DRAW_MEMBERS:
        raise NotEnoughMembers
    order = list(member_ids)
    secrets.SystemRandom().shuffle(order)
    return {order[i]: order[(i + 1) % len(order)] for i in range(len(order))}


def _locked(db: Session, group_id: uuid.UUID) -> Group:
    group = lock_group(db, group_id)
    if group is None:
        raise group_not_found()
    return group


def _drop_deleted_members(db: Session, group_id: uuid.UUID) -> None:
    """RG18: a deleted account only stays in a drawn group. Once the group is open again (RG15)
    it leaves, so a new draw never gives to, or expects a gift from, a deleted user."""
    deleted = select(User.id).where(User.deleted_at.is_not(None))
    db.execute(
        delete(GroupMember).where(
            GroupMember.group_id == group_id, GroupMember.user_id.in_(deleted)
        )
    )
    db.flush()


def launch_draw(db: Session, group_id: uuid.UUID, admin: User) -> Group:
    get_group_as_admin(db, group_id, admin)
    group = _locked(db, group_id)
    if group.status == "drawn":
        raise group_drawn()
    _drop_deleted_members(db, group_id)
    members = list(db.scalars(select(GroupMember).where(GroupMember.group_id == group_id)))
    try:
        pairs = draw_cycle([m.user_id for m in members])
    except NotEnoughMembers:
        raise not_enough_members() from None
    for giver_id, receiver_id in pairs.items():
        db.add(Assignment(group_id=group_id, giver_id=giver_id, receiver_id=receiver_id))
    for m in members:
        m.opened_at = None
    group.status = "drawn"
    group.drawn_at = datetime.now(UTC)
    db.commit()
    return group


def cancel_draw(db: Session, group_id: uuid.UUID, admin: User) -> Group:
    get_group_as_admin(db, group_id, admin)
    group = _locked(db, group_id)
    if group.status != "drawn":
        raise group_not_drawn()
    db.execute(delete(Assignment).where(Assignment.group_id == group_id))
    _drop_deleted_members(db, group_id)
    for m in db.scalars(select(GroupMember).where(GroupMember.group_id == group_id)):
        m.opened_at = None
    group.status = "open"
    group.drawn_at = None
    group.draw_cancelled_at = datetime.now(UTC)
    db.commit()
    return group


def reveal(db: Session, group_id: uuid.UUID, user: User) -> Reveal:
    group = get_group_as_member(db, group_id, user)
    if group.status != "drawn":
        raise group_not_drawn()
    assignment = db.scalar(
        select(Assignment).where(Assignment.group_id == group_id, Assignment.giver_id == user.id)
    )
    mine = get_membership(db, group_id, user)
    receiver = get_membership_by_id(db, group_id, assignment.receiver_id) if assignment else None
    if assignment is None or mine is None or receiver is None:
        raise group_not_drawn()
    if mine.opened_at is None:
        mine.opened_at = datetime.now(UTC)
    deleted = receiver.user.deleted_at is not None
    out = Reveal(
        receiver=RevealReceiver(
            user_id=receiver.user_id,
            display_name=receiver.display_name,
            avatar_url=None if deleted else avatar_url(receiver.user.avatar_path),
            is_deleted=deleted,
        ),
        receiver_wishlist=receiver.wishlist,
        budget_min=group.budget_min,
        budget_max=group.budget_max,
        currency=group.currency,  # type: ignore[arg-type]
    )
    db.commit()
    return out


def get_membership_by_id(
    db: Session, group_id: uuid.UUID, user_id: uuid.UUID
) -> GroupMember | None:
    return db.scalar(
        select(GroupMember).where(GroupMember.group_id == group_id, GroupMember.user_id == user_id)
    )
