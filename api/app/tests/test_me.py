from pathlib import Path
from typing import Any

from fastapi.testclient import TestClient

from app.core.config import settings
from app.core.security import SESSION_COOKIE
from app.main import app
from app.tests.test_auth import CSRF, PASSWORD, login, png_bytes, register

NEW_PASSWORD = "purple walrus sings loudly"  # noqa: S105


def avatar_file(url: str) -> Path:
    return Path(settings.avatar_dir) / url.rsplit("/", 1)[1]


def put_avatar(client: TestClient, data: bytes) -> Any:
    return client.put(
        "/api/me/avatar", files={"avatar": ("a.png", data, "image/png")}, headers=CSRF
    )


def change_password(client: TestClient, current: str, new: str) -> Any:
    return client.put(
        "/api/me/password",
        json={"current_password": current, "new_password": new},
        headers=CSRF,
    )


def delete_account(client: TestClient, password: str) -> Any:
    return client.request("DELETE", "/api/me", json={"password": password}, headers=CSRF)


def test_change_avatar(client: TestClient) -> None:
    old = register(client, avatar=png_bytes("red")).json()["avatar_url"]
    res = put_avatar(client, png_bytes("blue"))
    assert res.status_code == 200
    new = res.json()["avatar_url"]
    assert new != old
    assert avatar_file(new).exists()
    assert not avatar_file(old).exists()


def test_change_avatar_invalid_image(client: TestClient) -> None:
    old = register(client, avatar=png_bytes()).json()["avatar_url"]
    res = put_avatar(client, b"nope")
    assert res.status_code == 422
    assert res.json()["error"]["code"] == "INVALID_IMAGE"
    assert avatar_file(old).exists()


def test_change_password_errors(client: TestClient) -> None:
    register(client)
    res = change_password(client, "not my password", NEW_PASSWORD)
    assert res.status_code == 401
    assert res.json()["error"]["code"] == "WRONG_PASSWORD"
    res = change_password(client, PASSWORD, "short")
    assert res.status_code == 422
    assert res.json()["error"]["code"] == "WEAK_PASSWORD"


def test_change_password_revokes_other_sessions(client: TestClient) -> None:
    register(client)
    with TestClient(app, raise_server_exceptions=False) as other:
        assert login(other).status_code == 200
        assert change_password(client, PASSWORD, NEW_PASSWORD).status_code == 204
        assert other.get("/api/auth/me").status_code == 401
    assert client.get("/api/auth/me").status_code == 200
    client.cookies.clear()
    assert login(client).status_code == 401
    assert login(client, password=NEW_PASSWORD).status_code == 200


def test_delete_account(client: TestClient) -> None:
    url = register(client, avatar=png_bytes()).json()["avatar_url"]
    res = delete_account(client, "not my password")
    assert res.status_code == 401
    assert res.json()["error"]["code"] == "WRONG_PASSWORD"

    assert delete_account(client, PASSWORD).status_code == 204
    assert SESSION_COOKIE not in client.cookies
    assert not avatar_file(url).exists()
    assert login(client).status_code == 401
    assert register(client).status_code == 201
