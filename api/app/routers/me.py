"""R05-R07 (task 2.5). Contract (phase 2): paths, parameters and response models are fixed."""

from typing import Annotated

from fastapi import APIRouter, Depends, File, Request, Response, UploadFile
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.core.errors import AppError
from app.core.security import CurrentUser
from app.schemas.auth import AccountDeleteIn, PasswordChangeIn, UserOut

router = APIRouter(prefix="/api/me", tags=["me"])


def _todo() -> AppError:
    return AppError(501, "NOT_IMPLEMENTED", "This part of Santa Planner is still being built.")


@router.put("/avatar", response_model=UserOut)
def change_avatar(
    user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
    avatar: Annotated[UploadFile, File()],
) -> UserOut:
    """R05: 422 INVALID_IMAGE. The previous files are deleted."""
    raise _todo()


@router.put("/password", status_code=204)
def change_password(
    request: Request,
    body: PasswordChangeIn,
    user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
) -> None:
    """R06: 401 WRONG_PASSWORD; 422 WEAK_PASSWORD. Other sessions are revoked."""
    raise _todo()


@router.delete("", status_code=204)
def delete_account(
    request: Request,
    response: Response,
    body: AccountDeleteIn,
    user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
) -> None:
    """R07: 401 WRONG_PASSWORD. RG18 (accounts part, task 2.5): sessions and photo deleted,
    pseudo anonymised to deleted-<8 hex>, deleted_at set, cookie cleared."""
    raise _todo()
