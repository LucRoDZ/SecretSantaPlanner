"""Access control of the group routes (RG5, RG20)."""

import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Group, GroupMember, User
from app.services.group_errors import admin_only, group_not_found


def get_membership(db: Session, group_id: uuid.UUID, user: User) -> GroupMember | None:
    return db.scalar(
        select(GroupMember).where(GroupMember.group_id == group_id, GroupMember.user_id == user.id)
    )


def get_group_as_member(db: Session, group_id: uuid.UUID, user: User) -> Group:
    """The group if the user is a member, else 404 GROUP_NOT_FOUND (RG20)."""
    group = db.get(Group, group_id)
    if group is None or get_membership(db, group_id, user) is None:
        raise group_not_found()
    return group


def get_group_as_admin(db: Session, group_id: uuid.UUID, user: User) -> Group:
    """The group if the user is its admin; 404 for a non-member, 403 ADMIN_ONLY for a member."""
    group = get_group_as_member(db, group_id, user)
    if group.admin_id != user.id:
        raise admin_only()
    return group


def lock_group(db: Session, group_id: uuid.UUID) -> Group | None:
    """SELECT ... FOR UPDATE: serialises joins, removals and (phase 4) draws on one group."""
    stmt = select(Group).where(Group.id == group_id).with_for_update()
    # populate_existing: a Group already in the session is reloaded, not served stale.
    return db.scalar(stmt.execution_options(populate_existing=True))
