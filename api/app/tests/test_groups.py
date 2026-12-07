from datetime import UTC, datetime

from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Group, GroupMember, User
from app.tests.factories import CSRF, act_as, make_group, make_user


def _setup(db: Session) -> tuple[User, User, User, Group]:
    admin = make_user(db)
    member = make_user(db)
    outsider = make_user(db)
    group = make_group(db, admin, [member])
    db.commit()
    return admin, member, outsider, group


def test_list_orders_recent_first(db: Session, client: TestClient) -> None:
    user = make_user(db)
    old = make_group(db, user)
    old.name = "Old"
    new = make_group(db, user)
    new.name = "New"
    make_group(db, make_user(db))
    db.commit()
    new.created_at = datetime(2021, 1, 1, tzinfo=UTC)
    old.created_at = datetime(2020, 1, 1, tzinfo=UTC)
    db.commit()
    act_as(client, db, user)
    res = client.get("/api/groups")
    assert res.status_code == 200
    assert [g["name"] for g in res.json()] == ["New", "Old"]
    assert res.json()[0]["is_admin"] is True


def test_preview_avatars_limited_to_five(db: Session, client: TestClient) -> None:
    admin = make_user(db)
    group = make_group(db, admin, [make_user(db) for _ in range(7)])
    db.commit()
    act_as(client, db, admin)
    item = client.get("/api/groups").json()[0]
    assert item["id"] == str(group.id)
    assert item["member_count"] == 8
    assert len(item["member_preview_avatars"]) == 5


def test_create_group(db: Session, client: TestClient) -> None:
    user = make_user(db, "camille")
    act_as(client, db, user)
    res = client.post("/api/groups", json={"name": "  Friends  ", "budget_max": 30}, headers=CSRF)
    assert res.status_code == 201
    body = res.json()
    assert body["name"] == "Friends"
    assert body["theme"] == "red"
    assert body["is_admin"] is True
    assert body["invite_code"]
    assert [m["display_name"] for m in body["members"]] == ["camille"]


def test_create_limit_20(db: Session, client: TestClient) -> None:
    user = make_user(db)
    for _ in range(20):
        make_group(db, user)
    db.commit()
    act_as(client, db, user)
    res = client.post("/api/groups", json={"name": "One more"}, headers=CSRF)
    assert res.status_code == 409
    assert res.json()["error"]["code"] == "TOO_MANY_GROUPS"


def test_create_validation(db: Session, client: TestClient) -> None:
    act_as(client, db, make_user(db))
    for payload in (
        {"name": "a"},
        {"name": "a" * 61},
        {"name": "ok", "budget_max": 0},
        {"name": "ok", "budget_max": 100001},
        {"name": "ok", "theme": "neon"},
        {"name": "ok", "description": "x" * 281},
    ):
        res = client.post("/api/groups", json=payload, headers=CSRF)
        assert res.status_code == 422, payload
        assert res.json()["error"]["code"] == "VALIDATION_ERROR"


def test_get_group_admin_and_member(db: Session, client: TestClient) -> None:
    admin, member, _, group = _setup(db)
    act_as(client, db, admin)
    res = client.get(f"/api/groups/{group.id}")
    assert res.status_code == 200
    assert res.json()["invite_code"] == group.invite_code
    act_as(client, db, member)
    res = client.get(f"/api/groups/{group.id}")
    assert res.status_code == 200
    assert res.json()["invite_code"] is None
    assert res.json()["is_admin"] is False


def test_wishlist_does_not_leak(db: Session, client: TestClient) -> None:
    admin, member, _, group = _setup(db)
    gm = db.scalar(
        select(GroupMember).where(
            GroupMember.group_id == group.id, GroupMember.user_id == member.id
        )
    )
    assert gm is not None
    gm.wishlist = "SECRET-SOCKS"
    db.commit()
    act_as(client, db, member)
    assert client.get(f"/api/groups/{group.id}").json()["my_wishlist"] == "SECRET-SOCKS"
    act_as(client, db, admin)
    res = client.get(f"/api/groups/{group.id}")
    assert "SECRET-SOCKS" not in res.text
    assert res.json()["my_wishlist"] is None
    assert any(m["has_wishlist"] for m in res.json()["members"])


def test_non_member_gets_404(db: Session, client: TestClient) -> None:
    _, _, outsider, group = _setup(db)
    act_as(client, db, outsider)
    url = f"/api/groups/{group.id}"
    calls = [
        client.get(url),
        client.patch(url, json={"name": "Nope"}, headers=CSRF),
        client.delete(url, headers=CSRF),
        client.post(f"{url}/invite/regenerate", headers=CSRF),
    ]
    for res in calls:
        assert res.status_code == 404
        assert res.json()["error"]["code"] == "GROUP_NOT_FOUND"


def test_member_gets_403(db: Session, client: TestClient) -> None:
    _, member, _, group = _setup(db)
    act_as(client, db, member)
    url = f"/api/groups/{group.id}"
    calls = [
        client.patch(url, json={"name": "Nope"}, headers=CSRF),
        client.delete(url, headers=CSRF),
        client.post(f"{url}/invite/regenerate", headers=CSRF),
    ]
    for res in calls:
        assert res.status_code == 403
        assert res.json()["error"]["code"] == "ADMIN_ONLY"


def test_update_group(db: Session, client: TestClient) -> None:
    admin, _, _, group = _setup(db)
    act_as(client, db, admin)
    url = f"/api/groups/{group.id}"
    res = client.patch(url, json={"budget_max": 25, "theme": "pine"}, headers=CSRF)
    assert res.status_code == 200
    assert res.json()["budget_max"] == 25
    assert res.json()["theme"] == "pine"
    assert res.json()["name"] == "Office party"
    res = client.patch(url, json={"budget_max": None}, headers=CSRF)
    assert res.json()["budget_max"] is None
    assert res.json()["theme"] == "pine"


def test_update_validation(db: Session, client: TestClient) -> None:
    admin, _, _, group = _setup(db)
    act_as(client, db, admin)
    url = f"/api/groups/{group.id}"
    for payload in (
        {"name": "a"},
        {"name": None},
        {"theme": None},
        {"theme": "neon"},
        {"budget_max": 0},
        {"budget_max": 100001},
        {"description": "x" * 281},
    ):
        res = client.patch(url, json=payload, headers=CSRF)
        assert res.status_code == 422, payload
        assert res.json()["error"]["code"] == "VALIDATION_ERROR"


def test_update_drawn_group(db: Session, client: TestClient) -> None:
    admin = make_user(db)
    group = make_group(db, admin, [make_user(db)], status="drawn", budget_max=20)
    db.commit()
    act_as(client, db, admin)
    url = f"/api/groups/{group.id}"
    res = client.patch(url, json={"name": "Renamed", "description": "Bring snacks"}, headers=CSRF)
    assert res.status_code == 200
    assert res.json()["name"] == "Renamed"
    assert res.json()["description"] == "Bring snacks"
    res = client.patch(url, json={"budget_max": 50}, headers=CSRF)
    assert res.status_code == 409
    assert res.json()["error"]["code"] == "GROUP_LOCKED"
    res = client.patch(url, json={"name": "Again", "theme": "pine"}, headers=CSRF)
    assert res.status_code == 409


def test_delete_group(db: Session, client: TestClient) -> None:
    admin, _, _, group = _setup(db)
    gid = group.id
    act_as(client, db, admin)
    res = client.delete(f"/api/groups/{gid}", headers=CSRF)
    assert res.status_code == 204
    db.expire_all()
    assert db.get(Group, gid) is None
    assert client.get(f"/api/groups/{gid}").status_code == 404


def test_regenerate_invite(db: Session, client: TestClient) -> None:
    admin, _, _, group = _setup(db)
    old = group.invite_code
    act_as(client, db, admin)
    res = client.post(f"/api/groups/{group.id}/invite/regenerate", headers=CSRF)
    assert res.status_code == 200
    new = res.json()["invite_code"]
    assert new != old
    db.expire_all()
    fresh = db.get(Group, group.id)
    assert fresh is not None
    assert fresh.invite_code == new
    assert db.scalar(select(Group).where(Group.invite_code == old)) is None


def test_budget_range_and_currency(client: TestClient, db: Session) -> None:
    user = make_user(db)
    act_as(client, db, user)
    res = client.post(
        "/api/groups",
        json={"name": "Yen", "budget_min": 2000, "budget_max": 5000, "currency": "JPY"},
        headers=CSRF,
    )
    assert res.status_code == 201
    body = res.json()
    assert (body["budget_min"], body["budget_max"], body["currency"]) == (2000, 5000, "JPY")

    url = f"/api/groups/{body['id']}"
    res = client.patch(url, json={"budget_min": 6000}, headers=CSRF)
    assert res.status_code == 422
    assert res.json()["error"]["fields"][0]["field"] == "budget_min"
    res = client.patch(url, json={"currency": None}, headers=CSRF)
    assert res.status_code == 422
    res = client.patch(url, json={"budget_max": None, "currency": "USD"}, headers=CSRF)
    assert res.status_code == 200
    assert (res.json()["budget_max"], res.json()["currency"]) == (None, "USD")


def test_budget_min_above_max_and_unknown_currency_refused(client: TestClient, db: Session) -> None:
    act_as(client, db, make_user(db))
    for body in (
        {"name": "ok", "budget_min": 50, "budget_max": 10},
        {"name": "ok", "currency": "XYZ"},
    ):
        assert client.post("/api/groups", json=body, headers=CSRF).status_code == 422


def test_currency_locked_after_draw(client: TestClient, db: Session) -> None:
    admin = make_user(db)
    group = make_group(db, admin, [make_user(db), make_user(db)], status="drawn")
    act_as(client, db, admin)
    res = client.patch(f"/api/groups/{group.id}", json={"currency": "USD"}, headers=CSRF)
    assert res.status_code == 409
