from datetime import UTC, datetime, timedelta

import pytest
from fastapi import Response
from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.errors import AppError
from app.core.security import (
    SESSION_COOKIE,
    CurrentUser,
    check_password_policy,
    create_session,
    hash_password,
    hash_token,
    revoke_other_sessions,
    revoke_session,
    set_session_cookie,
    verify_password,
)
from app.main import app
from app.models import User, UserSession

CSRF = {"X-Requested-With": "fetch"}


@app.get("/api/_test/whoami")
def _whoami(user: CurrentUser) -> dict[str, str]:
    return {"pseudo": user.pseudo}


@app.post("/api/_test/cookie")
def _cookie(response: Response) -> dict[str, str]:
    set_session_cookie(response, "tok")
    return {}


def make_user(db: Session, pseudo: str = "camille") -> User:
    user = User(pseudo=pseudo, password_hash=hash_password("correct horse battery"))
    db.add(user)
    db.flush()
    return user


def find_session(db: Session, token: str) -> UserSession | None:
    return db.scalar(select(UserSession).where(UserSession.token_hash == hash_token(token)))


def test_hash_and_verify() -> None:
    h = hash_password("correct horse battery")
    assert h.startswith("$argon2id$")
    assert verify_password(h, "correct horse battery")
    assert not verify_password(h, "wrong")
    assert not verify_password("not-a-hash", "x")


def test_policy_too_short() -> None:
    with pytest.raises(AppError) as e:
        check_password_policy("short", "camille")
    assert e.value.code == "WEAK_PASSWORD"
    assert e.value.status_code == 422


def test_policy_weak() -> None:
    with pytest.raises(AppError):
        check_password_policy("password123", "camille")


def test_policy_strong() -> None:
    check_password_policy("violet tractor harbour lemon", "camille")


def test_policy_pseudo_weakens() -> None:
    with pytest.raises(AppError):
        check_password_policy("camillecamille", "camille")


def test_token_and_hash(db: Session) -> None:
    user = make_user(db)
    token = create_session(db, user, "UA" * 300)
    assert len(token) == 43
    assert len(hash_token(token)) == 64
    row = find_session(db, token)
    assert row is not None
    assert row.user_agent is not None and len(row.user_agent) == 255
    assert row.expires_at > datetime.now(UTC) + timedelta(days=29)


def test_current_user(client: TestClient, db: Session) -> None:
    assert client.get("/api/_test/whoami").status_code == 401
    token = create_session(db, make_user(db), None)
    client.cookies.set(SESSION_COOKIE, token)
    r = client.get("/api/_test/whoami")
    assert r.status_code == 200
    assert r.json() == {"pseudo": "camille"}


def test_unknown_token(client: TestClient) -> None:
    client.cookies.set(SESSION_COOKIE, "nope")
    assert client.get("/api/_test/whoami").status_code == 401


def test_expired_session_deleted(client: TestClient, db: Session) -> None:
    token = create_session(db, make_user(db), None)
    row = find_session(db, token)
    assert row is not None
    row.expires_at = datetime.now(UTC) - timedelta(seconds=1)
    db.flush()
    client.cookies.set(SESSION_COOKIE, token)
    r = client.get("/api/_test/whoami")
    assert r.status_code == 401
    assert r.json()["error"]["code"] == "NOT_AUTHENTICATED"
    assert find_session(db, token) is None


def test_deleted_user(client: TestClient, db: Session) -> None:
    user = make_user(db)
    token = create_session(db, user, None)
    user.deleted_at = datetime.now(UTC)
    db.flush()
    client.cookies.set(SESSION_COOKIE, token)
    assert client.get("/api/_test/whoami").status_code == 401


def test_revoke(db: Session) -> None:
    user = make_user(db)
    a = create_session(db, user, None)
    b = create_session(db, user, None)
    create_session(db, user, None)
    revoke_session(db, a)
    assert find_session(db, a) is None
    revoke_other_sessions(db, user, b)
    left = db.scalars(select(UserSession.token_hash).where(UserSession.user_id == user.id)).all()
    assert list(left) == [hash_token(b)]
    revoke_other_sessions(db, user, None)
    assert not db.scalars(select(UserSession).where(UserSession.user_id == user.id)).all()


def test_csrf(client: TestClient) -> None:
    r = client.post("/api/_test/cookie")
    assert r.status_code == 403
    assert r.json()["error"]["code"] == "CSRF_HEADER_MISSING"
    assert client.post("/api/_test/cookie", headers=CSRF).status_code == 200
    assert client.get("/api/health").status_code == 200


def test_cookie_flags(client: TestClient) -> None:
    header = client.post("/api/_test/cookie", headers=CSRF).headers["set-cookie"].lower()
    assert f"{SESSION_COOKIE}=" in header
    assert "httponly" in header
    assert "samesite=lax" in header
    assert "path=/" in header
