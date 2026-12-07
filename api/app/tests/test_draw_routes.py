from fastapi.testclient import TestClient
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Assignment, Group, GroupMember
from app.services.draw import launch_draw
from app.tests.factories import CSRF, act_as, make_group, make_user


def test_rights(client: TestClient, db: Session) -> None:
    admin, member, outsider = make_user(db), make_user(db), make_user(db)
    group = make_group(db, admin, [member, make_user(db)])
    db.commit()
    url = f"/api/groups/{group.id}/draw"
    assert act_as(client, db, outsider).post(url, headers=CSRF).status_code == 404
    res = act_as(client, db, member).post(url, headers=CSRF)
    assert res.status_code == 403
    assert res.json()["error"]["code"] == "ADMIN_ONLY"
    assert act_as(client, db, member).post(url + "/cancel", headers=CSRF).status_code == 403


def test_not_enough_members(client: TestClient, db: Session) -> None:
    admin = make_user(db)
    group = make_group(db, admin, [make_user(db)])
    db.commit()
    res = act_as(client, db, admin).post(f"/api/groups/{group.id}/draw", headers=CSRF)
    assert res.status_code == 409
    assert res.json()["error"]["code"] == "NOT_ENOUGH_MEMBERS"


def test_launch_cancel_relaunch(client: TestClient, db: Session) -> None:
    admin = make_user(db)
    group = make_group(db, admin, [make_user(db), make_user(db), make_user(db)])
    db.commit()
    c = act_as(client, db, admin)
    url = f"/api/groups/{group.id}"
    assert c.post(url + "/draw/cancel", headers=CSRF).json()["error"]["code"] == "GROUP_NOT_DRAWN"
    res = c.post(url + "/draw", headers=CSRF)
    assert res.status_code == 200
    assert res.json()["status"] == "drawn"
    assert res.json()["drawn_at"] is not None
    count = select(func.count()).select_from(Assignment).where(Assignment.group_id == group.id)
    assert db.scalar(count) == 4
    again = c.post(url + "/draw", headers=CSRF)
    assert again.status_code == 409
    assert again.json()["error"]["code"] == "GROUP_DRAWN"

    assert c.post(url + "/reveal", headers=CSRF).status_code == 200
    assert c.get(url).json()["has_opened"] is True
    res = c.post(url + "/draw/cancel", headers=CSRF)
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "open"
    assert body["drawn_at"] is None
    assert body["draw_cancelled_at"] is not None
    assert body["has_opened"] is False
    assert db.scalar(count) == 0
    opened = select(func.count()).where(
        GroupMember.group_id == group.id, GroupMember.opened_at.is_not(None)
    )
    assert db.scalar(opened) == 0
    assert c.post(url + "/draw", headers=CSRF).status_code == 200


def test_second_launch_sees_drawn(db: Session) -> None:
    # The shared test session makes real concurrency impossible; the row lock is what makes the
    # second call see "drawn", so two successive calls exercise the same check.
    import pytest

    from app.core.errors import AppError

    admin = make_user(db)
    group = make_group(db, admin, [make_user(db), make_user(db)])
    db.commit()
    launch_draw(db, group.id, admin)
    with pytest.raises(AppError) as exc:
        launch_draw(db, group.id, admin)
    assert exc.value.code == "GROUP_DRAWN"
    assert db.get(Group, group.id) is not None


def test_cancel_drops_deleted_members(client: TestClient, db: Session) -> None:
    """RG18 + RG15: after a cancellation a deleted account leaves, so it is never drawn again."""
    from datetime import UTC, datetime

    admin, b, c = make_user(db), make_user(db), make_user(db)
    group = make_group(db, admin, [b, c])
    db.commit()
    url = f"/api/groups/{group.id}"
    client_admin = act_as(client, db, admin)
    assert client_admin.post(url + "/draw", headers=CSRF).status_code == 200
    c.deleted_at = datetime.now(UTC)  # what account deletion leaves in a drawn group
    db.commit()
    res = client_admin.post(url + "/draw/cancel", headers=CSRF)
    assert [m["user_id"] for m in res.json()["members"]] == [str(admin.id), str(b.id)]
    res = client_admin.post(url + "/draw", headers=CSRF)
    assert res.json()["error"]["code"] == "NOT_ENOUGH_MEMBERS"
