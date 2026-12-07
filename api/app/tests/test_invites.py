from fastapi.testclient import TestClient
from httpx import Response
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.ratelimit import limiter
from app.models import GroupMember
from app.tests.factories import CSRF, act_as, make_group, make_user


def join(client: TestClient, code: str, name: str = "Newcomer") -> Response:
    res: Response = client.post(
        f"/api/invites/{code}/join", json={"display_name": name}, headers=CSRF
    )
    return res


def test_preview_visitor_and_member(client: TestClient, db: Session) -> None:
    admin, member = make_user(db, "boss"), make_user(db)
    group = make_group(db, admin, [member], theme="pine", budget_max=30, currency="USD")
    db.commit()

    body = act_as(client, db, None).get(f"/api/invites/{group.invite_code}").json()
    assert body == {
        "group_name": "Office party",
        "admin_pseudo": "boss",
        "member_count": 2,
        "status": "open",
        "theme": "pine",
        "exchange_date": None,
        "budget_min": None,
        "budget_max": 30,
        "currency": "USD",
        "is_member": False,
        "group_id": None,
    }
    body = act_as(client, db, member).get(f"/api/invites/{group.invite_code}").json()
    assert body["is_member"] is True
    assert body["group_id"] == str(group.id)


def test_preview_drawn_group(client: TestClient, db: Session) -> None:
    group = make_group(db, make_user(db), status="drawn")
    db.commit()
    res = act_as(client, db, None).get(f"/api/invites/{group.invite_code}")
    assert res.status_code == 200
    assert res.json()["status"] == "drawn"


def test_preview_unknown_and_old_code(client: TestClient, db: Session) -> None:
    group = make_group(db, make_user(db))
    old = group.invite_code
    group.invite_code = "freshcode123"
    db.commit()
    for code in ("nope", old):
        res = act_as(client, db, None).get(f"/api/invites/{code}")
        assert res.status_code == 404
        assert res.json()["error"]["code"] == "INVITE_INVALID"


def test_join(client: TestClient, db: Session) -> None:
    user = make_user(db)
    group = make_group(db, make_user(db))
    db.commit()
    res = join(act_as(client, db, user), group.invite_code, "Newcomer")
    assert res.status_code == 200
    body = res.json()
    assert body["id"] == str(group.id)
    assert body["invite_code"] is None
    assert body["members"][-1]["display_name"] == "Newcomer"
    db.expire_all()
    assert db.get(GroupMember, (group.id, user.id)) is not None


def test_join_unknown_code(client: TestClient, db: Session) -> None:
    res = join(act_as(client, db, make_user(db)), "nope")
    assert (res.status_code, res.json()["error"]["code"]) == (404, "INVITE_INVALID")


def test_join_already_member(client: TestClient, db: Session) -> None:
    user = make_user(db)
    group = make_group(db, make_user(db), [user])
    db.commit()
    res = join(act_as(client, db, user), group.invite_code)
    assert (res.status_code, res.json()["error"]["code"]) == (409, "ALREADY_MEMBER")


def test_join_drawn(client: TestClient, db: Session) -> None:
    group = make_group(db, make_user(db), status="drawn")
    db.commit()
    res = join(act_as(client, db, make_user(db)), group.invite_code)
    assert (res.status_code, res.json()["error"]["code"]) == (409, "GROUP_DRAWN")


def test_join_full(client: TestClient, db: Session) -> None:
    group = make_group(db, make_user(db), [make_user(db) for _ in range(49)])
    db.commit()
    res = join(act_as(client, db, make_user(db)), group.invite_code)
    assert (res.status_code, res.json()["error"]["code"]) == (409, "GROUP_FULL")
    rows = db.scalars(select(GroupMember).where(GroupMember.group_id == group.id)).all()
    assert len(rows) == 50


def test_join_display_name_bounds(client: TestClient, db: Session) -> None:
    group = make_group(db, make_user(db))
    db.commit()
    act_as(client, db, make_user(db))
    for name in ("a", "a" * 31):
        res = join(client, group.invite_code, name)
        assert (res.status_code, res.json()["error"]["code"]) == (422, "VALIDATION_ERROR")


def test_join_requires_login(client: TestClient, db: Session) -> None:
    group = make_group(db, make_user(db))
    db.commit()
    assert join(act_as(client, db, None), group.invite_code).status_code == 401


def test_join_rate_limit(client: TestClient, db: Session) -> None:
    act_as(client, db, make_user(db))
    db.commit()
    limiter.enabled = True
    limiter.reset()
    try:
        codes = [join(client, "nope").status_code for _ in range(21)]
        assert codes == [404] * 20 + [429]
    finally:
        limiter.enabled = False
        limiter.reset()
