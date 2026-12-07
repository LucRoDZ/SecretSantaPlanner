import uuid
from typing import Any

from fastapi.testclient import TestClient
from httpx import Response
from sqlalchemy.orm import Session

from app.models import GroupMember
from app.tests.factories import CSRF, act_as, make_group, make_user


def patch(client: TestClient, group_id: uuid.UUID, body: dict[str, Any]) -> Response:
    res: Response = client.patch(f"/api/groups/{group_id}/me", json=body, headers=CSRF)
    return res


def delete(client: TestClient, group_id: uuid.UUID, user_id: uuid.UUID) -> Response:
    res: Response = client.delete(f"/api/groups/{group_id}/members/{user_id}", headers=CSRF)
    return res


def test_update_name_and_wishlist(client: TestClient, db: Session) -> None:
    user = make_user(db)
    group = make_group(db, make_user(db), [user])
    db.commit()
    act_as(client, db, user)
    res = patch(client, group.id, {"display_name": "Nick", "wishlist": "Socks"})
    assert res.status_code == 200
    assert res.json()["display_name"] == "Nick"
    assert res.json()["has_wishlist"] is True
    assert "wishlist" not in res.json()
    # Only the fields sent change.
    assert patch(client, group.id, {"display_name": "Nicky"}).json()["has_wishlist"] is True
    # Null clears the wishlist.
    res = patch(client, group.id, {"wishlist": None})
    assert res.json()["has_wishlist"] is False
    assert res.json()["display_name"] == "Nicky"


def test_update_works_when_drawn(client: TestClient, db: Session) -> None:
    user = make_user(db)
    group = make_group(db, make_user(db), [user], status="drawn")
    db.commit()
    assert patch(act_as(client, db, user), group.id, {"wishlist": "Tea"}).status_code == 200


def test_update_validation(client: TestClient, db: Session) -> None:
    admin = make_user(db)
    group = make_group(db, admin)
    db.commit()
    act_as(client, db, admin)
    for body in ({"wishlist": "x" * 1001}, {"display_name": None}, {"display_name": "a"}):
        res = patch(client, group.id, body)
        assert (res.status_code, res.json()["error"]["code"]) == (422, "VALIDATION_ERROR")


def test_update_non_member(client: TestClient, db: Session) -> None:
    group = make_group(db, make_user(db))
    db.commit()
    res = patch(act_as(client, db, make_user(db)), group.id, {"wishlist": "x"})
    assert (res.status_code, res.json()["error"]["code"]) == (404, "GROUP_NOT_FOUND")


def test_admin_removes_member(client: TestClient, db: Session) -> None:
    admin, user = make_user(db), make_user(db)
    group = make_group(db, admin, [user])
    db.commit()
    assert delete(act_as(client, db, admin), group.id, user.id).status_code == 204
    db.expire_all()
    assert db.get(GroupMember, (group.id, user.id)) is None


def test_member_leaves(client: TestClient, db: Session) -> None:
    user = make_user(db)
    group = make_group(db, make_user(db), [user])
    db.commit()
    assert delete(act_as(client, db, user), group.id, user.id).status_code == 204
    db.expire_all()
    assert db.get(GroupMember, (group.id, user.id)) is None


def test_member_cannot_remove_other(client: TestClient, db: Session) -> None:
    a, b = make_user(db), make_user(db)
    group = make_group(db, make_user(db), [a, b])
    db.commit()
    res = delete(act_as(client, db, a), group.id, b.id)
    assert (res.status_code, res.json()["error"]["code"]) == (403, "ADMIN_ONLY")


def test_admin_cannot_leave(client: TestClient, db: Session) -> None:
    admin = make_user(db)
    group = make_group(db, admin)
    db.commit()
    res = delete(act_as(client, db, admin), group.id, admin.id)
    assert (res.status_code, res.json()["error"]["code"]) == (409, "ADMIN_CANNOT_LEAVE")


def test_drawn_group_blocks_leaving_and_removing(client: TestClient, db: Session) -> None:
    admin, user = make_user(db), make_user(db)
    group = make_group(db, admin, [user], status="drawn")
    db.commit()
    for actor in (user, admin):
        res = delete(act_as(client, db, actor), group.id, user.id)
        assert (res.status_code, res.json()["error"]["code"]) == (409, "GROUP_DRAWN")


def test_unknown_target(client: TestClient, db: Session) -> None:
    admin = make_user(db)
    group = make_group(db, admin)
    db.commit()
    res = delete(act_as(client, db, admin), group.id, uuid.uuid4())
    assert (res.status_code, res.json()["error"]["code"]) == (404, "MEMBER_NOT_FOUND")


def test_remove_by_non_member(client: TestClient, db: Session) -> None:
    admin = make_user(db)
    group = make_group(db, admin)
    db.commit()
    assert delete(act_as(client, db, make_user(db)), group.id, admin.id).status_code == 404
