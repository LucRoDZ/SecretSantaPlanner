"""R10-R15 (task 3.3). Contract (phase 3): paths, parameters and response models are fixed."""

import uuid
from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.core.security import CurrentUser
from app.schemas.group import GroupCreate, GroupDetail, GroupSummary, GroupUpdate, InviteCodeOut
from app.services import groups as svc
from app.services.access import get_group_as_member
from app.services.group_views import group_detail, group_summary

router = APIRouter(prefix="/api/groups", tags=["groups"])


@router.get("", response_model=list[GroupSummary])
def list_groups(user: CurrentUser, db: Annotated[Session, Depends(get_db)]) -> list[GroupSummary]:
    """R10 (F19): the caller's groups, most recently created first."""
    return [group_summary(g, user) for g in svc.list_user_groups(db, user)]


@router.post("", status_code=201, response_model=GroupDetail)
def create_group(
    body: GroupCreate, user: CurrentUser, db: Annotated[Session, Depends(get_db)]
) -> GroupDetail:
    """R11 (F10, RG6, RG19): the creator is admin and first member (display name = pseudo).
    409 TOO_MANY_GROUPS when the caller already administers 20 groups."""
    return group_detail(db, svc.create_group(db, user, body), user)


@router.get("/{group_id}", response_model=GroupDetail)
def get_group(
    group_id: uuid.UUID, user: CurrentUser, db: Annotated[Session, Depends(get_db)]
) -> GroupDetail:
    """R12: 404 GROUP_NOT_FOUND for a non-member (RG20)."""
    return group_detail(db, get_group_as_member(db, group_id, user), user)


@router.patch("/{group_id}", response_model=GroupDetail)
def update_group(
    group_id: uuid.UUID,
    body: GroupUpdate,
    user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
) -> GroupDetail:
    """R13 (F15): admin. Once drawn, only name and description: any other field sent
    -> 409 GROUP_LOCKED."""
    return group_detail(db, svc.update_group(db, user, group_id, body), user)


@router.delete("/{group_id}", status_code=204)
def delete_group(
    group_id: uuid.UUID, user: CurrentUser, db: Annotated[Session, Depends(get_db)]
) -> None:
    """R14 (F18): admin, any status. Members cascade."""
    svc.delete_group(db, user, group_id)


@router.post("/{group_id}/invite/regenerate", response_model=InviteCodeOut)
def regenerate_invite(
    group_id: uuid.UUID, user: CurrentUser, db: Annotated[Session, Depends(get_db)]
) -> InviteCodeOut:
    """R15 (RG8): admin. The previous code stops working at once."""
    return InviteCodeOut(invite_code=svc.regenerate_code(db, user, group_id))
