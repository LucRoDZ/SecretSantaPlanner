"""R05-R07 (task 2.5). Contract (phase 2): paths, parameters and response models are fixed."""

from typing import Annotated

from fastapi import APIRouter, Depends, File, Request, Response, UploadFile
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.core.security import SESSION_COOKIE, CurrentUser, clear_session_cookie
from app.models import User
from app.schemas.auth import AccountDeleteIn, PasswordChangeIn, UserOut
from app.services import accounts
from app.services.avatars import MAX_AVATAR_BYTES, avatar_url

router = APIRouter(prefix="/api/me", tags=["me"])


def _user_out(user: User) -> UserOut:
    return UserOut(id=user.id, pseudo=user.pseudo, avatar_url=avatar_url(user.avatar_path))


@router.put("/avatar", response_model=UserOut)
def change_avatar(
    user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
    avatar: Annotated[UploadFile, File()],
) -> UserOut:
    """R05: 422 INVALID_IMAGE. The previous files are deleted."""
    data = avatar.file.read(MAX_AVATAR_BYTES + 1)
    return _user_out(accounts.change_avatar(db, user, data))


@router.put("/password", status_code=204)
def change_password(
    request: Request,
    body: PasswordChangeIn,
    user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
) -> None:
    """R06: 401 WRONG_PASSWORD; 422 WEAK_PASSWORD. Other sessions are revoked."""
    accounts.change_password(
        db, user, body.current_password, body.new_password, request.cookies.get(SESSION_COOKIE)
    )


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
    accounts.delete_account(db, user, body.password)
    clear_session_cookie(response)
