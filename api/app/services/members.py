"""Membership changes (R17-R19). Each function commits."""

import uuid

from sqlalchemy.orm import Session

from app.core.errors import AppError
from app.models import Group, GroupMember, User
from app.schemas.group import MAX_MEMBERS, JoinIn, MemberUpdate
from app.services.access import get_membership, lock_group
from app.services.group_errors import (
    admin_cannot_leave,
    admin_only,
    already_member,
    group_drawn,
    group_full,
    invite_invalid,
    member_not_found,
)


def join_group(db: Session, code: str, user: User, body: JoinIn) -> Group:
    """R17: checks run in a fixed order, under a row lock on the group."""
    found = db.query(Group.id).filter(Group.invite_code == code).scalar()
    if found is None:
        raise invite_invalid()
    group = lock_group(db, found)
    if group is None:
        raise invite_invalid()
    if get_membership(db, group.id, user) is not None:
        raise already_member()
    if group.status == "drawn":
        raise group_drawn()
    db.refresh(group)
    if len(group.members) >= MAX_MEMBERS:
        raise group_full()
    db.add(GroupMember(group_id=group.id, user_id=user.id, display_name=body.display_name))
    db.commit()
    return group


def update_me(db: Session, group: Group, user: User, body: MemberUpdate) -> GroupMember:
    """R18: only the fields sent are applied."""
    member = get_membership(db, group.id, user)
    if member is None:
        raise member_not_found()
    sent = body.model_fields_set
    if "display_name" in sent:
        if body.display_name is None:
            raise AppError(422, "VALIDATION_ERROR", "Your name can't be empty.")
        member.display_name = body.display_name
    if "wishlist" in sent:
        member.wishlist = body.wishlist
    db.commit()
    return member


def remove_member(db: Session, group: Group, user: User, user_id: uuid.UUID) -> None:
    """R19: the admin removes someone, or a member leaves. Locks before reading the status."""
    is_self = user_id == user.id
    if is_self and group.admin_id == user.id:
        raise admin_cannot_leave()
    if not is_self and group.admin_id != user.id:
        raise admin_only()
    locked = lock_group(db, group.id)
    if locked is None:
        raise member_not_found()
    target = db.get(GroupMember, (group.id, user_id))
    if target is None:
        raise member_not_found()
    if locked.status == "drawn":
        raise group_drawn()
    db.delete(target)
    db.commit()
