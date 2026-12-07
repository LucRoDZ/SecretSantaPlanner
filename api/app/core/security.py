"""Passwords, session tokens, cookies, current user and CSRF (task 2.2).

Contract (phase 2): the signatures below are fixed; task 2.2 writes the bodies.
"""

from datetime import timedelta
from typing import Annotated

from fastapi import Depends, Request, Response
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.models import User

SESSION_COOKIE = "santa_session"
SESSION_DURATION = timedelta(days=30)
MIN_PASSWORD_LENGTH = 10
MIN_ZXCVBN_SCORE = 3


def hash_password(password: str) -> str:
    """Argon2id hash."""
    raise NotImplementedError


def verify_password(password_hash: str, password: str) -> bool:
    """True if the password matches; never raises on a mismatch."""
    raise NotImplementedError


def check_password_policy(password: str, pseudo: str) -> None:
    """RG2. Raises AppError(422, "WEAK_PASSWORD", <message in the 19.3 voice>)."""
    raise NotImplementedError


def hash_token(token: str) -> str:
    """Hex SHA-256 of a session token (64 chars)."""
    raise NotImplementedError


def create_session(db: Session, user: User, user_agent: str | None) -> str:
    """Stores a new session (expires in SESSION_DURATION) and returns the raw 256-bit token."""
    raise NotImplementedError


def revoke_session(db: Session, token: str) -> None:
    """Deletes the session of this token, if any."""
    raise NotImplementedError


def revoke_other_sessions(db: Session, user: User, keep_token: str | None) -> None:
    """Deletes every session of the user except the one of keep_token."""
    raise NotImplementedError


def set_session_cookie(response: Response, token: str) -> None:
    """HttpOnly, SameSite=Lax, Secure per settings.cookie_secure, Max-Age 30 days, path /."""
    raise NotImplementedError


def clear_session_cookie(response: Response) -> None:
    raise NotImplementedError


def current_user(request: Request, db: Annotated[Session, Depends(get_db)]) -> User:
    """User of the session cookie. Expired session: deleted. Missing, unknown, expired or
    deleted user: AppError(401, "NOT_AUTHENTICATED")."""
    raise NotImplementedError


CurrentUser = Annotated[User, Depends(current_user)]


def require_csrf(request: Request) -> None:
    """POST, PUT, PATCH, DELETE without the X-Requested-With header:
    AppError(403, "CSRF_HEADER_MISSING"). Wired app-wide in main.py."""
    raise NotImplementedError
