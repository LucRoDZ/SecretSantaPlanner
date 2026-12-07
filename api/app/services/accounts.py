"""Account logic (R01-R07): register, authenticate, change avatar and password, delete."""

import re
import secrets
from datetime import UTC, datetime

from sqlalchemy import delete, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.errors import AppError
from app.core.security import (
    check_password_policy,
    hash_password,
    revoke_other_sessions,
    verify_password,
)
from app.models import GroupMember, User, UserSession
from app.models.user import PSEUDO_PATTERN
from app.services.access import lock_group
from app.services.avatars import delete_avatar, save_avatar

_DUMMY_HASH = hash_password("not-a-real-password")


DELETED_PREFIX = "deleted-"


def _taken() -> AppError:
    return AppError(409, "PSEUDO_TAKEN", "That username is taken. Try adding a number.")


def _wrong_password() -> AppError:
    return AppError(401, "WRONG_PASSWORD", "That's not your current password.")


def register(db: Session, pseudo: str, password: str, avatar_data: bytes | None) -> User:
    if not re.fullmatch(PSEUDO_PATTERN, pseudo):
        raise AppError(
            422,
            "INVALID_PSEUDO",
            "Use 3 to 20 letters, numbers, dots, dashes or underscores.",
            fields=[
                {
                    "field": "pseudo",
                    "message": "Use 3 to 20 letters, numbers, dots, dashes or underscores.",
                }
            ],
        )
    # "deleted-" names anonymised accounts (RG18): reserved so nobody can pose as one.
    if pseudo.lower().startswith(DELETED_PREFIX):
        raise _taken()
    if db.scalar(select(User.id).where(User.pseudo == pseudo)) is not None:
        raise _taken()
    check_password_policy(password, pseudo)
    avatar_name = save_avatar(avatar_data) if avatar_data else None
    user = User(pseudo=pseudo, password_hash=hash_password(password), avatar_path=avatar_name)
    try:
        db.add(user)
        db.commit()
    except IntegrityError:
        db.rollback()
        delete_avatar(avatar_name)
        raise _taken() from None
    except Exception:
        db.rollback()
        delete_avatar(avatar_name)
        raise
    return user


def authenticate(db: Session, pseudo: str, password: str) -> User:
    user = db.scalar(select(User).where(User.pseudo == pseudo))
    if user is None or user.deleted_at is not None:
        verify_password(_DUMMY_HASH, password)
        raise AppError(401, "BAD_CREDENTIALS", "Wrong username or password.")
    if not verify_password(user.password_hash, password):
        raise AppError(401, "BAD_CREDENTIALS", "Wrong username or password.")
    user.last_login_at = datetime.now(UTC)
    db.commit()
    return user


def change_avatar(db: Session, user: User, data: bytes) -> User:
    new_name = save_avatar(data)
    old_name = user.avatar_path
    user.avatar_path = new_name
    try:
        db.commit()
    except Exception:
        db.rollback()
        delete_avatar(new_name)
        raise
    delete_avatar(old_name)
    return user


def change_password(
    db: Session, user: User, current: str, new: str, keep_token: str | None
) -> None:
    if not verify_password(user.password_hash, current):
        raise _wrong_password()
    check_password_policy(new, user.pseudo)
    user.password_hash = hash_password(new)
    db.commit()
    revoke_other_sessions(db, user, keep_token)


def _leave_groups(db: Session, user: User) -> None:
    """RG18: open group, the membership goes; drawn group, it stays (shown as deleted).
    An administrator hands over to the oldest active member, else the group is deleted."""
    group_ids = db.scalars(select(GroupMember.group_id).where(GroupMember.user_id == user.id)).all()
    for group_id in group_ids:
        group = lock_group(db, group_id)
        if group is None:
            continue
        if group.status == "open":
            db.execute(
                delete(GroupMember).where(
                    GroupMember.group_id == group.id, GroupMember.user_id == user.id
                )
            )
            db.flush()
            db.expire(group, ["members"])
        if group.admin_id != user.id:
            continue
        heir = db.scalar(
            select(GroupMember.user_id)
            .join(User, User.id == GroupMember.user_id)
            .where(
                GroupMember.group_id == group.id,
                GroupMember.user_id != user.id,
                User.deleted_at.is_(None),
            )
            .order_by(GroupMember.joined_at)
            .limit(1)
        )
        if heir is None:
            db.delete(group)
        else:
            group.admin_id = heir
        db.flush()


def delete_account(db: Session, user: User, password: str) -> None:
    if not verify_password(user.password_hash, password):
        raise _wrong_password()
    old_avatar = user.avatar_path
    _leave_groups(db, user)
    db.execute(delete(UserSession).where(UserSession.user_id == user.id))
    user.pseudo = DELETED_PREFIX + secrets.token_hex(4)
    user.password_hash = hash_password(secrets.token_urlsafe(32))
    user.avatar_path = None
    user.deleted_at = datetime.now(UTC)
    db.commit()
    delete_avatar(old_avatar)
