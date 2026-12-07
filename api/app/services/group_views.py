"""Builds the response models of the groups API. The only place that decides what a caller
sees of a group: invite_code to the admin only, wishlists never except the caller's own (RG17)."""

from sqlalchemy.orm import Session

from app.models import Group, GroupMember, User
from app.schemas.group import (
    PREVIEW_AVATARS,
    GroupDetail,
    GroupSummary,
    Member,
    MemberPreview,
)
from app.services.avatars import avatar_url


def _is_deleted(member: GroupMember) -> bool:
    return member.user.deleted_at is not None


def member_out(group: Group, member: GroupMember) -> Member:
    deleted = _is_deleted(member)
    return Member(
        user_id=member.user_id,
        display_name=member.display_name,
        avatar_url=None if deleted else avatar_url(member.user.avatar_path),
        is_admin=member.user_id == group.admin_id,
        has_wishlist=bool(member.wishlist),
        is_deleted=deleted,
    )


def group_summary(group: Group, user: User) -> GroupSummary:
    return GroupSummary(
        id=group.id,
        name=group.name,
        status=group.status,  # type: ignore[arg-type]
        theme=group.theme,  # type: ignore[arg-type]
        budget_min=group.budget_min,
        budget_max=group.budget_max,
        currency=group.currency,  # type: ignore[arg-type]
        exchange_date=group.exchange_date,
        member_count=len(group.members),
        member_preview_avatars=[
            MemberPreview(
                display_name=m.display_name,
                avatar_url=None if _is_deleted(m) else avatar_url(m.user.avatar_path),
            )
            for m in group.members[:PREVIEW_AVATARS]
        ],
        is_admin=group.admin_id == user.id,
    )


def group_detail(db: Session, group: Group, user: User) -> GroupDetail:
    """The caller must be a member (checked by access.get_group_as_member)."""
    db.refresh(group)
    is_admin = group.admin_id == user.id
    mine = next((m for m in group.members if m.user_id == user.id), None)
    return GroupDetail(
        id=group.id,
        name=group.name,
        description=group.description,
        status=group.status,  # type: ignore[arg-type]
        theme=group.theme,  # type: ignore[arg-type]
        budget_min=group.budget_min,
        budget_max=group.budget_max,
        currency=group.currency,  # type: ignore[arg-type]
        exchange_date=group.exchange_date,
        invite_code=group.invite_code if is_admin else None,
        is_admin=is_admin,
        members=[member_out(group, m) for m in group.members],
        my_wishlist=mine.wishlist if mine else None,
        drawn_at=group.drawn_at,
        opened_count=(
            sum(1 for m in group.members if m.opened_at is not None)
            if is_admin and group.status == "drawn"
            else None
        ),
        has_opened=mine is not None and mine.opened_at is not None,
        draw_cancelled_at=group.draw_cancelled_at,
    )
