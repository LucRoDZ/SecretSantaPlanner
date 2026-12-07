from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.models import Assignment, GroupMember
from app.services.draw import launch_draw
from app.tests.factories import CSRF, act_as, make_group, make_user


def test_reveal_flow(client: TestClient, db: Session) -> None:
    admin = make_user(db)
    others = [make_user(db), make_user(db), make_user(db)]
    group = make_group(db, admin, others, max_budget_euros=30)
    for m in db.query(GroupMember).filter_by(group_id=group.id):
        m.wishlist = f"wish-{m.user_id}"
    db.commit()
    url = f"/api/groups/{group.id}"
    # Not drawn yet.
    res = act_as(client, db, others[0]).post(url + "/reveal", headers=CSRF)
    assert res.status_code == 409
    assert res.json()["error"]["code"] == "GROUP_NOT_DRAWN"

    launch_draw(db, group.id, admin)
    giver = others[0]
    pair = db.get(Assignment, (group.id, giver.id))
    assert pair is not None
    c = act_as(client, db, giver)
    assert c.get(url).json()["has_opened"] is False
    res = c.post(url + "/reveal", headers=CSRF)
    assert res.status_code == 200
    body = res.json()
    assert body["receiver"]["user_id"] == str(pair.receiver_id)
    assert body["receiver_wishlist"] == f"wish-{pair.receiver_id}"
    assert body["max_budget_euros"] == 30
    assert body["receiver"]["is_deleted"] is False

    member = db.get(GroupMember, (group.id, giver.id))
    assert member is not None
    first = member.opened_at
    assert first is not None
    assert c.post(url + "/reveal", headers=CSRF).json() == body
    db.refresh(member)
    assert member.opened_at == first
    assert c.get(url).json()["has_opened"] is True
    assert c.get(url).json()["opened_count"] is None

    admin_view = act_as(client, db, admin).get(url).json()
    assert admin_view["opened_count"] == 1
    assert admin_view["has_opened"] is False


def test_reveal_rights(client: TestClient, db: Session) -> None:
    admin = make_user(db)
    group = make_group(db, admin, [make_user(db), make_user(db)])
    db.commit()
    res = act_as(client, db, make_user(db)).post(f"/api/groups/{group.id}/reveal", headers=CSRF)
    assert res.status_code == 404
