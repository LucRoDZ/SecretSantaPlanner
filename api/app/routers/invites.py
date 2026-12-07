"""R16-R17 (task 3.4). Contract (phase 3): paths, parameters and response models are fixed."""

from typing import Annotated

from fastapi import APIRouter, Depends, Path, Request
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.db import get_db
from app.core.errors import AppError
from app.core.ratelimit import limiter
from app.core.security import CurrentUser, OptionalUser
from app.schemas.group import GroupDetail, InvitePreview, JoinIn

router = APIRouter(prefix="/api/invites", tags=["invites"])

JOIN_RATE = settings.join_rate_limit
InviteCode = Annotated[str, Path(max_length=32)]


def _todo() -> AppError:
    return AppError(501, "NOT_IMPLEMENTED", "Not built yet.")


@router.get("/{code}", response_model=InvitePreview)
def preview_invite(
    code: InviteCode, user: OptionalUser, db: Annotated[Session, Depends(get_db)]
) -> InvitePreview:
    """R16 (F12): public. 404 INVITE_INVALID for an unknown (or regenerated) code. A drawn group
    still answers 200 with status "drawn" (S08 shows RG9's message)."""
    raise _todo()


@router.post("/{code}/join", response_model=GroupDetail)
@limiter.limit(JOIN_RATE)
def join_group(
    request: Request,
    code: InviteCode,
    body: JoinIn,
    user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
) -> GroupDetail:
    """R17 (F13, RG7, RG9): 404 INVITE_INVALID; 409 ALREADY_MEMBER, GROUP_DRAWN, GROUP_FULL
    (checked in that order, under a row lock on the group). 429 after JOIN_RATE per IP."""
    raise _todo()
