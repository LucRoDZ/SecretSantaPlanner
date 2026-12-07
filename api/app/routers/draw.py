"""R20-R22 (tasks 4.3, 4.4). Contract (phase 4): paths, parameters and response models are fixed."""

import uuid
from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.core.errors import AppError
from app.core.security import CurrentUser
from app.schemas.group import GroupDetail, Reveal

router = APIRouter(prefix="/api/groups", tags=["draw"])


def _todo() -> AppError:
    return AppError(501, "NOT_IMPLEMENTED", "Not built yet.")


@router.post("/{group_id}/draw", response_model=GroupDetail)
def launch_draw(
    group_id: uuid.UUID, user: CurrentUser, db: Annotated[Session, Depends(get_db)]
) -> GroupDetail:
    """R20 (F20, RG10-RG12): admin. Under lock_group: 409 GROUP_DRAWN if drawn,
    409 NOT_ENOUGH_MEMBERS under 3 members; else assignments inserted, status drawn,
    drawn_at now, opened_at of every member reset, in one transaction."""
    raise _todo()


@router.post("/{group_id}/draw/cancel", response_model=GroupDetail)
def cancel_draw(
    group_id: uuid.UUID, user: CurrentUser, db: Annotated[Session, Depends(get_db)]
) -> GroupDetail:
    """R21 (F25, RG15): admin. 409 GROUP_NOT_DRAWN if open. Assignments deleted, opened_at
    reset, status open, drawn_at None, draw_cancelled_at now."""
    raise _todo()


@router.post("/{group_id}/reveal", response_model=Reveal)
def reveal(
    group_id: uuid.UUID, user: CurrentUser, db: Annotated[Session, Depends(get_db)]
) -> Reveal:
    """R22 (F22, F23): member. 409 GROUP_NOT_DRAWN if open. Returns the caller's receiver only;
    sets the caller's opened_at the first time (idempotent afterwards)."""
    raise _todo()
