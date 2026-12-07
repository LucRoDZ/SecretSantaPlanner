"""RG18: account deletion and the groups the user belonged to."""

import uuid
from datetime import UTC, datetime

from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.models import Group, GroupMember, User
from app.tests.factories import CSRF, act_as, make_group, make_user

PASSWORD = "correct horse battery staple"  # noqa: S105


def real_user(db: Session) -> User:
    user = make_user(db)
    user.password_hash = hash_password(PASSWORD)
    db.flush()
    return user


def delete_me(client: TestClient, db: Session, user: User) -> None:
    act_as(client, db, user)
    res = client.request("DELETE", "/api/me", json={"password": PASSWORD}, headers=CSRF)
    assert res.status_code == 204


def member_ids(db: Session, group: Group) -> list[uuid.UUID]:
    rows = db.scalars(
        select(GroupMember.user_id)
        .where(GroupMember.group_id == group.id)
        .order_by(GroupMember.joined_at)
    )
    return list(rows)


def test_member_of_open_group_is_removed(client: TestClient, db: Session) -> None:
    admin, member = real_user(db), real_user(db)
    group = make_group(db, admin, [member])
    delete_me(client, db, member)
    assert member_ids(db, group) == [admin.id]
    db.refresh(group)
    assert group.admin_id == admin.id


def test_open_group_admin_passes_to_oldest_active(client: TestClient, db: Session) -> None:
    admin, gone, heir, last = (real_user(db) for _ in range(4))
    group = make_group(db, admin, [gone, heir, last])
    gone.deleted_at = datetime.now(UTC)
    db.flush()
    delete_me(client, db, admin)
    db.refresh(group)
    assert group.admin_id == heir.id
    assert admin.id not in member_ids(db, group)


def test_lone_open_group_admin_deletes_group(client: TestClient, db: Session) -> None:
    admin = real_user(db)
    group = make_group(db, admin)
    group_id = group.id
    delete_me(client, db, admin)
    db.expire_all()
    assert db.get(Group, group_id) is None


def test_drawn_group_keeps_row_and_transfers_admin(client: TestClient, db: Session) -> None:
    admin, member = real_user(db), real_user(db)
    group = make_group(db, admin, [member], status="drawn")
    delete_me(client, db, admin)
    assert admin.id in member_ids(db, group)
    act_as(client, db, member)
    body = client.get(f"/api/groups/{group.id}").json()
    deleted = next(m for m in body["members"] if m["user_id"] == str(admin.id))
    assert deleted["is_deleted"] is True
    assert deleted["avatar_url"] is None
    assert body["is_admin"] is True
