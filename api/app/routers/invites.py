"""R16-R17 (task 3.4). Contract (phase 3): paths, parameters and response models are fixed."""

from typing import Annotated

from fastapi import APIRouter, Depends, Path, Request
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.db import get_db
from app.core.ratelimit import limiter
from app.core.security import CurrentUser, OptionalUser
from app.models import Group, User
from app.schemas.group import GroupDetail, InvitePreview, JoinIn
from app.services import members as members_service
from app.services.access import get_membership
from app.services.group_errors import invite_invalid
from app.services.group_views import group_detail

router = APIRouter(prefix="/api/invites", tags=["invites"])

JOIN_RATE = settings.join_rate_limit
InviteCode = Annotated[str, Path(max_length=32)]


@router.get("/{code}", response_model=InvitePreview)
def preview_invite(
    code: InviteCode, user: OptionalUser, db: Annotated[Session, Depends(get_db)]
) -> InvitePreview:
    """R16 (F12): public. 404 INVITE_INVALID for an unknown (or regenerated) code. A drawn group
    still answers 200 with status "drawn" (S08 shows RG9's message)."""
    group = db.scalar(select(Group).where(Group.invite_code == code))
    if group is None:
        raise invite_invalid()
    is_member = user is not None and get_membership(db, group.id, user) is not None
    admin = db.get(User, group.admin_id)
    if admin is None:
        raise invite_invalid()
    return InvitePreview(
        group_name=group.name,
        admin_pseudo=admin.pseudo,
        member_count=len(group.members),
        status=group.status,  # type: ignore[arg-type]
        theme=group.theme,  # type: ignore[arg-type]
        exchange_date=group.exchange_date,
        budget_min=group.budget_min,
        budget_max=group.budget_max,
        currency=group.currency,  # type: ignore[arg-type]
        is_member=is_member,
        group_id=group.id if is_member else None,
    )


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
    group = members_service.join_group(db, code, user, body)
    return group_detail(db, group, user)
