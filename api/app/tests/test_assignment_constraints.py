import pytest
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models import Assignment
from app.tests.factories import make_group, make_user


def test_self_draw_refused(db: Session) -> None:
    a = make_user(db)
    group = make_group(db, a, [make_user(db)])
    with pytest.raises(IntegrityError), db.begin_nested():
        db.add(Assignment(group_id=group.id, giver_id=a.id, receiver_id=a.id))
        db.flush()


def test_duplicate_receiver_refused(db: Session) -> None:
    a, b, c = make_user(db), make_user(db), make_user(db)
    group = make_group(db, a, [b, c])
    db.add(Assignment(group_id=group.id, giver_id=a.id, receiver_id=c.id))
    db.flush()
    with pytest.raises(IntegrityError), db.begin_nested():
        db.add(Assignment(group_id=group.id, giver_id=b.id, receiver_id=c.id))
        db.flush()
