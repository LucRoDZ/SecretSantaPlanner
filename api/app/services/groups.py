"""Group use cases R10-R15 (task 3.3)."""

import uuid

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.errors import AppError
from app.models import Group, GroupMember, User
from app.schemas.group import MAX_ADMINISTERED_GROUPS, GroupCreate, GroupUpdate
from app.services.access import get_group_as_admin
from app.services.group_errors import group_locked, too_many_groups
from app.services.invites import new_unique_code

_LOCKED_FREE_FIELDS = {"name", "description"}


def list_user_groups(db: Session, user: User) -> list[Group]:
    return list(
        db.scalars(
            select(Group)
            .join(GroupMember, GroupMember.group_id == Group.id)
            .where(GroupMember.user_id == user.id)
            .order_by(Group.created_at.desc(), Group.id)
        )
    )


def _check_budget(budget_min: int | None, budget_max: int | None) -> None:
    """Both bounds set: the minimum cannot exceed the maximum."""
    if budget_min is not None and budget_max is not None and budget_min > budget_max:
        raise AppError(
            422,
            "VALIDATION_ERROR",
            "Some fields need another look.",
            [{"field": "budget_min", "message": "The minimum can't be above the maximum."}],
        )


def create_group(db: Session, user: User, body: GroupCreate) -> Group:
    # Lock the user's row so two concurrent creations cannot both pass the RG19 count.
    db.execute(select(User.id).where(User.id == user.id).with_for_update())
    administered = db.scalar(
        select(func.count()).select_from(Group).where(Group.admin_id == user.id)
    )
    if (administered or 0) >= MAX_ADMINISTERED_GROUPS:
        raise too_many_groups()
    _check_budget(body.budget_min, body.budget_max)
    group = Group(
        admin_id=user.id,
        name=body.name,
        description=body.description,
        budget_min=body.budget_min,
        budget_max=body.budget_max,
        currency=body.currency,
        exchange_date=body.exchange_date,
        theme=body.theme,
        invite_code=new_unique_code(db),
    )
    db.add(group)
    db.flush()
    db.add(GroupMember(group_id=group.id, user_id=user.id, display_name=user.pseudo))
    db.commit()
    return group


def update_group(db: Session, user: User, group_id: uuid.UUID, body: GroupUpdate) -> Group:
    group = get_group_as_admin(db, group_id, user)
    sent = body.model_fields_set
    nulls = [f for f in ("name", "theme", "currency") if f in sent and getattr(body, f) is None]
    if nulls:
        raise AppError(
            422,
            "VALIDATION_ERROR",
            "Some fields need another look.",
            [{"field": f, "message": "This can't be empty."} for f in nulls],
        )
    if group.status == "drawn" and sent - _LOCKED_FREE_FIELDS:
        raise group_locked()
    budget_min = body.budget_min if "budget_min" in sent else group.budget_min
    budget_max = body.budget_max if "budget_max" in sent else group.budget_max
    _check_budget(budget_min, budget_max)
    for field in sent:
        setattr(group, field, getattr(body, field))
    db.commit()
    return group


def delete_group(db: Session, user: User, group_id: uuid.UUID) -> None:
    group = get_group_as_admin(db, group_id, user)
    db.delete(group)
    db.commit()


def regenerate_code(db: Session, user: User, group_id: uuid.UUID) -> str:
    group = get_group_as_admin(db, group_id, user)
    group.invite_code = new_unique_code(db)
    db.commit()
    return group.invite_code
