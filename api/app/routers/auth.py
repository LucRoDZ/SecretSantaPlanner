"""R01-R04 (task 2.4). Contract (phase 2): paths, parameters and response models are fixed."""

from typing import Annotated

from fastapi import APIRouter, Depends, File, Form, Request, Response, UploadFile
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.db import get_db
from app.core.ratelimit import limiter
from app.core.security import (
    SESSION_COOKIE,
    CurrentUser,
    clear_session_cookie,
    create_session,
    revoke_session,
    set_session_cookie,
)
from app.models import User
from app.schemas.auth import LoginIn, UserOut
from app.services import accounts
from app.services.avatars import MAX_AVATAR_BYTES, avatar_url

router = APIRouter(prefix="/api/auth", tags=["auth"])

LOGIN_RATE = settings.login_rate_limit


def _user_out(user: User) -> UserOut:
    return UserOut(id=user.id, pseudo=user.pseudo, avatar_url=avatar_url(user.avatar_path))


@router.post("/register", status_code=201, response_model=UserOut)
def register(
    request: Request,
    response: Response,
    db: Annotated[Session, Depends(get_db)],
    pseudo: Annotated[str, Form(max_length=20)],
    password: Annotated[str, Form(max_length=200)],
    avatar: Annotated[UploadFile | None, File()] = None,
) -> UserOut:
    """R01: creates the account (RG1, RG2, RG3), opens a session, sets the cookie.
    409 PSEUDO_TAKEN; 422 INVALID_PSEUDO, WEAK_PASSWORD, INVALID_IMAGE."""
    data = avatar.file.read(MAX_AVATAR_BYTES + 1) if avatar is not None else None
    user = accounts.register(db, pseudo, password, data)
    token = create_session(db, user, request.headers.get("user-agent"))
    set_session_cookie(response, token)
    return _user_out(user)


@router.post("/login", response_model=UserOut)
@limiter.limit(LOGIN_RATE)
def login(
    request: Request,
    response: Response,
    body: LoginIn,
    db: Annotated[Session, Depends(get_db)],
) -> UserOut:
    """R02: 401 BAD_CREDENTIALS (same message for unknown pseudo and wrong password);
    429 RATE_LIMITED after LOGIN_RATE per IP."""
    user = accounts.authenticate(db, body.pseudo, body.password)
    token = create_session(db, user, request.headers.get("user-agent"))
    set_session_cookie(response, token)
    return _user_out(user)


@router.post("/logout", status_code=204)
def logout(
    request: Request, response: Response, user: CurrentUser, db: Annotated[Session, Depends(get_db)]
) -> None:
    """R03: revokes the current session and clears the cookie."""
    token = request.cookies.get(SESSION_COOKIE)
    if token:
        revoke_session(db, token)
    clear_session_cookie(response)


@router.get("/me", response_model=UserOut)
def me(user: CurrentUser) -> UserOut:
    """R04."""
    return _user_out(user)
