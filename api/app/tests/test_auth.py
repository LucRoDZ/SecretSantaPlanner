import io
from pathlib import Path
from typing import Any

from fastapi.testclient import TestClient
from PIL import Image
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.ratelimit import limiter
from app.core.security import SESSION_COOKIE
from app.models import User

CSRF = {"X-Requested-With": "fetch"}
PASSWORD = "correct horse battery"  # noqa: S105


def png_bytes(color: str = "red") -> bytes:
    buf = io.BytesIO()
    Image.new("RGB", (80, 60), color).save(buf, format="PNG")
    return buf.getvalue()


def register(
    client: TestClient,
    pseudo: str = "camille",
    password: str = PASSWORD,
    avatar: bytes | None = None,
) -> Any:
    files = {"avatar": ("a.png", avatar, "image/png")} if avatar is not None else None
    return client.post(
        "/api/auth/register",
        data={"pseudo": pseudo, "password": password},
        files=files,
        headers=CSRF,
    )


def login(client: TestClient, pseudo: str = "camille", password: str = PASSWORD) -> Any:
    return client.post(
        "/api/auth/login", json={"pseudo": pseudo, "password": password}, headers=CSRF
    )


def test_register_ok(client: TestClient) -> None:
    res = register(client)
    assert res.status_code == 201
    body = res.json()
    assert body["pseudo"] == "camille"
    assert body["avatar_url"] is None
    assert set(body) == {"id", "pseudo", "avatar_url"}
    assert "httponly" in res.headers["set-cookie"].lower()
    assert SESSION_COOKIE in client.cookies
    assert client.get("/api/auth/me").status_code == 200


def test_register_with_avatar(client: TestClient) -> None:
    res = register(client, avatar=png_bytes())
    assert res.status_code == 201
    url = res.json()["avatar_url"]
    assert url.startswith("/api/media/avatars/")
    assert (Path(settings.avatar_dir) / url.rsplit("/", 1)[1]).exists()


def test_register_pseudo_taken_ignores_case(client: TestClient) -> None:
    assert register(client).status_code == 201
    res = register(client, pseudo="CAMILLE")
    assert res.status_code == 409
    assert res.json()["error"]["code"] == "PSEUDO_TAKEN"


def test_register_invalid_pseudo(client: TestClient) -> None:
    for pseudo in ("ab", "bad pseudo", "camille\n"):
        res = register(client, pseudo=pseudo)
        assert res.status_code == 422
        assert res.json()["error"]["code"] == "INVALID_PSEUDO"
        assert res.json()["error"]["fields"][0]["field"] == "pseudo"


def test_register_weak_password(client: TestClient) -> None:
    res = register(client, password="password123")  # noqa: S106
    assert res.status_code == 422
    assert res.json()["error"]["code"] == "WEAK_PASSWORD"


def test_register_invalid_image_creates_nothing(client: TestClient, db: Session) -> None:
    res = register(client, avatar=b"not an image")
    assert res.status_code == 422
    assert res.json()["error"]["code"] == "INVALID_IMAGE"
    assert db.scalar(select(func.count()).select_from(User).where(User.pseudo == "camille")) == 0


def test_login_ok_updates_last_login(client: TestClient, db: Session) -> None:
    register(client)
    client.cookies.clear()
    res = login(client)
    assert res.status_code == 200
    assert res.json()["pseudo"] == "camille"
    assert SESSION_COOKIE in client.cookies
    user = db.scalar(select(User).where(User.pseudo == "camille"))
    assert user is not None
    db.refresh(user)
    assert user.last_login_at is not None


def test_login_failures_share_one_body(client: TestClient) -> None:
    register(client)
    client.cookies.clear()
    wrong = login(client, password="wrong password here")  # noqa: S106
    unknown = login(client, pseudo="nobody")
    assert wrong.status_code == unknown.status_code == 401
    assert wrong.json() == unknown.json()
    assert wrong.json()["error"]["code"] == "BAD_CREDENTIALS"


def test_login_rate_limit(client: TestClient) -> None:
    # The limiter key is get_remote_address, i.e. the client IP: another IP has its own budget.
    limiter.enabled = True
    limiter.reset()
    try:
        codes = [login(client, pseudo="nobody").status_code for _ in range(6)]
        assert codes == [401] * 5 + [429]
        assert login(client, pseudo="nobody").json()["error"]["code"] == "RATE_LIMITED"
    finally:
        limiter.reset()


def test_logout(client: TestClient) -> None:
    register(client)
    res = client.post("/api/auth/logout", headers=CSRF)
    assert res.status_code == 204
    assert SESSION_COOKIE not in client.cookies
    assert client.get("/api/auth/me").status_code == 401


def test_me_without_cookie(client: TestClient) -> None:
    assert client.get("/api/auth/me").status_code == 401


def test_register_reserved_deleted_prefix(client: TestClient) -> None:
    res = register(client, pseudo="Deleted-1a2b3c4d")
    assert res.status_code == 409
    assert res.json()["error"]["code"] == "PSEUDO_TAKEN"
