import re

import pytest
from sqlalchemy.orm import Session

from app.services.invites import generate_code, new_unique_code
from app.tests.factories import make_group, make_user


def test_code_alphabet_and_length() -> None:
    codes = {generate_code() for _ in range(1000)}
    assert len(codes) == 1000
    assert all(re.fullmatch(r"[A-Za-z0-9_-]{12}", c) for c in codes)  # 12 chars x 6 bits = 72


def test_unique_code_skips_used(db: Session, monkeypatch: pytest.MonkeyPatch) -> None:
    group = make_group(db, make_user(db))
    seq = iter([group.invite_code, "freshcode123"])
    import app.services.invites as invites

    monkeypatch.setattr(invites, "generate_code", lambda: next(seq))
    assert new_unique_code(db) == "freshcode123"
