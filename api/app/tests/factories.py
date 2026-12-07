"""Shared test helpers for the groups API (phase 3 contract). Users are created directly in the
database (fast hash not needed: they log in through act_as, not through R02)."""

import secrets
from datetime import UTC, datetime, timedelta

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.core.security import SESSION_COOKIE, create_session
from app.models import Group, GroupMember, User
from app.services.invites import new_unique_code

CSRF = {"X-Requested-With": "fetch"}


def make_user(db: Session, pseudo: str | None = None) -> User:
    user = User(pseudo=pseudo or f"u{secrets.token_hex(4)}", password_hash="x")  # noqa: S106
    db.add(user)
    db.flush()
    return user


def make_group(
    db: Session, admin: User, members: list[User] | None = None, **fields: object
) -> Group:
    """A group run by admin, with admin first then members (joined_at one second apart)."""
    group = Group(admin_id=admin.id, name="Office party", invite_code=new_unique_code(db), **fields)
    db.add(group)
    db.flush()
    start = datetime.now(UTC) - timedelta(hours=1)
    for i, user in enumerate([admin, *(members or [])]):
        db.add(
            GroupMember(
                group_id=group.id,
                user_id=user.id,
                display_name=user.pseudo[:30],
                joined_at=start + timedelta(seconds=i),
            )
        )
    db.flush()
    return group


def act_as(client: TestClient, db: Session, user: User | None) -> TestClient:
    """Switches the client's session cookie to user (None: logged out)."""
    client.cookies.clear()
    if user is not None:
        client.cookies.set(SESSION_COOKIE, create_session(db, user, None))
    return client
