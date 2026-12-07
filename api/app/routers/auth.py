"""R01-R04 (task 2.4). Contract (phase 2): paths, parameters and response models are fixed."""

from typing import Annotated

from fastapi import APIRouter, Depends, File, Form, Request, Response, UploadFile
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.core.errors import AppError
from app.core.security import CurrentUser
from app.schemas.auth import LoginIn, UserOut

router = APIRouter(prefix="/api/auth", tags=["auth"])

LOGIN_RATE = "5/minute"


def _todo() -> AppError:
    return AppError(501, "NOT_IMPLEMENTED", "This part of Santa Planner is still being built.")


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
    raise _todo()


@router.post("/login", response_model=UserOut)
def login(
    request: Request,
    response: Response,
    body: LoginIn,
    db: Annotated[Session, Depends(get_db)],
) -> UserOut:
    """R02: 401 BAD_CREDENTIALS (same message for unknown pseudo and wrong password);
    429 RATE_LIMITED after LOGIN_RATE per IP."""
    raise _todo()


@router.post("/logout", status_code=204)
def logout(
    request: Request, response: Response, user: CurrentUser, db: Annotated[Session, Depends(get_db)]
) -> None:
    """R03: revokes the current session and clears the cookie."""
    raise _todo()


@router.get("/me", response_model=UserOut)
def me(user: CurrentUser) -> UserOut:
    """R04."""
    raise _todo()
