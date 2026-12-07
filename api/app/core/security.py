"""Passwords, session tokens, cookies, current user and CSRF (task 2.2).

Contract (phase 2): the signatures below are fixed; task 2.2 writes the bodies.
"""

import hashlib
import secrets
from datetime import UTC, datetime, timedelta
from typing import Annotated

from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError
from fastapi import Depends, Request, Response
from sqlalchemy import delete, select
from sqlalchemy.orm import Session
from zxcvbn import zxcvbn

from app.core.config import settings
from app.core.db import get_db
from app.core.errors import AppError
from app.models import User, UserSession

SESSION_COOKIE = "santa_session"
SESSION_DURATION = timedelta(days=30)
MIN_PASSWORD_LENGTH = 10
MIN_ZXCVBN_SCORE = 3

_hasher = PasswordHasher()
_UNSAFE_METHODS = {"POST", "PUT", "PATCH", "DELETE"}


def hash_password(password: str) -> str:
    """Argon2id hash."""
    return _hasher.hash(password)


def verify_password(password_hash: str, password: str) -> bool:
    """True if the password matches; never raises on a mismatch."""
    try:
        return _hasher.verify(password_hash, password)
    except (VerificationError, InvalidHashError):
        return False


def check_password_policy(password: str, pseudo: str) -> None:
    """RG2. Raises AppError(422, "WEAK_PASSWORD", <message in the 19.3 voice>)."""
    if len(password) < MIN_PASSWORD_LENGTH:
        raise AppError(422, "WEAK_PASSWORD", "Make it at least 10 characters long.")
    if zxcvbn(password, user_inputs=[pseudo])["score"] < MIN_ZXCVBN_SCORE:
        raise AppError(
            422,
            "WEAK_PASSWORD",
            "That password is too easy to guess. Try a few unrelated words together.",
        )


def hash_token(token: str) -> str:
    """Hex SHA-256 of a session token (64 chars)."""
    return hashlib.sha256(token.encode()).hexdigest()


def create_session(db: Session, user: User, user_agent: str | None) -> str:
    """Stores a new session (expires in SESSION_DURATION) and returns the raw 256-bit token."""
    token = secrets.token_urlsafe(32)
    db.add(
        UserSession(
            user_id=user.id,
            token_hash=hash_token(token),
            user_agent=user_agent[:255] if user_agent else None,
            expires_at=datetime.now(UTC) + SESSION_DURATION,
        )
    )
    db.commit()
    return token


def revoke_session(db: Session, token: str) -> None:
    """Deletes the session of this token, if any."""
    db.execute(delete(UserSession).where(UserSession.token_hash == hash_token(token)))
    db.commit()


def revoke_other_sessions(db: Session, user: User, keep_token: str | None) -> None:
    """Deletes every session of the user except the one of keep_token."""
    stmt = delete(UserSession).where(UserSession.user_id == user.id)
    if keep_token is not None:
        stmt = stmt.where(UserSession.token_hash != hash_token(keep_token))
    db.execute(stmt)
    db.commit()


def set_session_cookie(response: Response, token: str) -> None:
    """HttpOnly, SameSite=Lax, Secure per settings.cookie_secure, Max-Age 30 days, path /."""
    response.set_cookie(
        SESSION_COOKIE,
        token,
        max_age=int(SESSION_DURATION.total_seconds()),
        path="/",
        httponly=True,
        samesite="lax",
        secure=settings.cookie_secure,
    )


def clear_session_cookie(response: Response) -> None:
    response.delete_cookie(
        SESSION_COOKIE,
        path="/",
        httponly=True,
        samesite="lax",
        secure=settings.cookie_secure,
    )


def _not_authenticated() -> AppError:
    return AppError(401, "NOT_AUTHENTICATED", "Log in to keep going.")


def _session_user(request: Request, db: Session) -> User | None:
    token = request.cookies.get(SESSION_COOKIE)
    if not token:
        return None
    session = db.scalar(select(UserSession).where(UserSession.token_hash == hash_token(token)))
    if session is None:
        return None
    if session.expires_at <= datetime.now(UTC):
        db.delete(session)
        db.commit()
        return None
    user = db.get(User, session.user_id)
    if user is None or user.deleted_at is not None:
        return None
    return user


def current_user(request: Request, db: Annotated[Session, Depends(get_db)]) -> User:
    """User of the session cookie. Expired session: deleted. Missing, unknown, expired or
    deleted user: AppError(401, "NOT_AUTHENTICATED")."""
    user = _session_user(request, db)
    if user is None:
        raise _not_authenticated()
    return user


def optional_user(request: Request, db: Annotated[Session, Depends(get_db)]) -> User | None:
    """Like current_user, but None instead of 401 (public routes that adapt to a visitor)."""
    return _session_user(request, db)


CurrentUser = Annotated[User, Depends(current_user)]
OptionalUser = Annotated[User | None, Depends(optional_user)]


def require_csrf(request: Request) -> None:
    """POST, PUT, PATCH, DELETE without the X-Requested-With header:
    AppError(403, "CSRF_HEADER_MISSING"). Wired app-wide in main.py."""
    if request.method in _UNSAFE_METHODS and not request.headers.get("x-requested-with"):
        raise AppError(
            403,
            "CSRF_HEADER_MISSING",
            "This request is missing a safety header. Reload the page and try again.",
        )
