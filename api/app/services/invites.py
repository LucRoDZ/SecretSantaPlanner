"""Invite codes (RG8, D9): token_urlsafe(9) = 12 URL-safe characters, 72 random bits."""

import secrets

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Group

CODE_BYTES = 9
_MAX_ATTEMPTS = 5


def generate_code() -> str:
    return secrets.token_urlsafe(CODE_BYTES)


def new_unique_code(db: Session) -> str:
    """A code no group uses. A collision at 72 bits is next to impossible; retried anyway."""
    for _ in range(_MAX_ATTEMPTS):
        code = generate_code()
        if db.scalar(select(Group.id).where(Group.invite_code == code)) is None:
            return code
    raise RuntimeError("could not generate a unique invite code")
