import json
from typing import Any

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.models import Assignment, Group, GroupMember
from app.services.draw import launch_draw
from app.tests.factories import CSRF, act_as, make_group, make_user


def _keys(node: Any) -> set[str]:
    if isinstance(node, dict):
        return set(node) | {k for v in node.values() for k in _keys(v)}
    if isinstance(node, list):
        return {k for v in node for k in _keys(v)}
    return set()


def test_no_leak_of_pairs_or_wishlists(client: TestClient, db: Session) -> None:
    users = [make_user(db) for _ in range(4)]
    group: Group = make_group(db, users[0], users[1:])
    wish = {u.id: f"WISH-{i}-{u.id.hex}" for i, u in enumerate(users)}
    for m in db.query(GroupMember).filter_by(group_id=group.id):
        m.wishlist = wish[m.user_id]
    db.commit()
    launch_draw(db, group.id, users[0])
    pairs = {a.giver_id: a.receiver_id for a in db.query(Assignment).filter_by(group_id=group.id)}
    gid = group.id

    for caller in users:
        c = act_as(client, db, caller)
        own_receiver = pairs[caller.id]
        allowed_wishes = {wish[caller.id], wish[own_receiver]}
        reveal = c.post(f"/api/groups/{gid}/reveal", headers=CSRF)
        others = [
            c.get("/api/groups"),
            c.get(f"/api/groups/{gid}"),
            c.patch(f"/api/groups/{gid}/me", json={"display_name": "Zed"}, headers=CSRF),
            c.get(f"/api/invites/{group.invite_code}"),
        ]
        for res in [reveal, *others]:
            assert res.status_code == 200
            text = json.dumps(res.json())
            for u in users:
                if wish[u.id] not in allowed_wishes:
                    assert wish[u.id] not in text
        for res in others:
            # Group responses list members but never who offers to whom.
            assert not {"receiver", "receiver_id", "giver_id", "assignments"} & _keys(res.json())
        assert reveal.json()["receiver"]["user_id"] == str(own_receiver)
