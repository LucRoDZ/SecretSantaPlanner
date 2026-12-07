import uuid

import pytest
from sqlalchemy.orm import Session

from app.core.errors import AppError
from app.services.access import get_group_as_admin, get_group_as_member
from app.tests.factories import make_group, make_user


def test_member_and_admin(db: Session) -> None:
    admin, member, outsider = make_user(db), make_user(db), make_user(db)
    group = make_group(db, admin, [member])

    assert get_group_as_member(db, group.id, member).id == group.id
    assert get_group_as_admin(db, group.id, admin).id == group.id

    with pytest.raises(AppError) as exc:
        get_group_as_member(db, group.id, outsider)
    assert (exc.value.status_code, exc.value.code) == (404, "GROUP_NOT_FOUND")

    with pytest.raises(AppError) as exc:
        get_group_as_admin(db, group.id, outsider)
    assert (exc.value.status_code, exc.value.code) == (404, "GROUP_NOT_FOUND")

    with pytest.raises(AppError) as exc:
        get_group_as_admin(db, group.id, member)
    assert (exc.value.status_code, exc.value.code) == (403, "ADMIN_ONLY")


def test_unknown_group(db: Session) -> None:
    with pytest.raises(AppError) as exc:
        get_group_as_member(db, uuid.uuid4(), make_user(db))
    assert exc.value.code == "GROUP_NOT_FOUND"
