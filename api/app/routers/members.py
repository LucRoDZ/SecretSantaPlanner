"""R18-R19 (task 3.5). Contract (phase 3): paths, parameters and response models are fixed."""

import uuid
from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.core.security import CurrentUser
from app.schemas.group import Member, MemberUpdate
from app.services import members as members_service
from app.services.access import get_group_as_member
from app.services.group_views import member_out

router = APIRouter(prefix="/api/groups", tags=["members"])


@router.patch("/{group_id}/me", response_model=Member)
def update_me(
    group_id: uuid.UUID,
    body: MemberUpdate,
    user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
) -> Member:
    """R18 (F26): the caller's display name and wishlist, in any status. 404 for a non-member."""
    group = get_group_as_member(db, group_id, user)
    member = members_service.update_me(db, group, user, body)
    return member_out(group, member)


@router.delete("/{group_id}/members/{user_id}", status_code=204)
def remove_member(
    group_id: uuid.UUID,
    user_id: uuid.UUID,
    user: CurrentUser,
    db: Annotated[Session, Depends(get_db)],
) -> None:
    """R19 (F16, F17, RG14): the admin removes a member, or a member leaves (user_id = self).
    404 non-member; 403 ADMIN_ONLY when a member targets someone else; 404 MEMBER_NOT_FOUND;
    409 GROUP_DRAWN; 409 ADMIN_CANNOT_LEAVE (the admin targets themselves)."""
    group = get_group_as_member(db, group_id, user)
    members_service.remove_member(db, group, user, user_id)
