from fastapi import HTTPException, Request
from fastapi.testclient import TestClient
from pydantic import BaseModel

from app.core.errors import AppError
from app.core.ratelimit import limiter
from app.main import app

CSRF = {"X-Requested-With": "fetch"}


class Payload(BaseModel):
    name: str
    path: int = 0


@app.post("/api/_test/validate")
def _validate(payload: Payload) -> dict[str, str]:
    return {"name": payload.name}


@app.get("/api/_test/app-error")
def _app_error() -> None:
    raise AppError(409, "TEAPOT_BUSY", "The teapot is busy.")


@app.get("/api/_test/boom")
def _boom() -> None:
    raise RuntimeError("secret internal detail")


@app.get("/api/_test/unauthenticated")
def _unauthenticated() -> None:
    raise HTTPException(401)


@app.get("/api/_test/coded")
def _coded() -> None:
    raise HTTPException(403, {"code": "ADMIN_ONLY", "message": "Only the organizer can do that."})


@app.get("/api/_test/limited")
@limiter.limit("1/minute")
def _limited(request: Request) -> dict[str, str]:
    return {"ok": "yes"}


def test_unknown_route(client: TestClient) -> None:
    response = client.get("/api/nope")
    assert response.status_code == 404
    assert response.json()["error"]["code"] == "NOT_FOUND"


def test_method_not_allowed(client: TestClient) -> None:
    response = client.post("/api/health", headers=CSRF)
    assert response.status_code == 405
    assert response.json()["error"]["code"] == "METHOD_NOT_ALLOWED"


def test_validation_fields(client: TestClient) -> None:
    response = client.post("/api/_test/validate", json={}, headers=CSRF)
    assert response.status_code == 422
    error = response.json()["error"]
    assert error["code"] == "VALIDATION_ERROR"
    assert error["fields"][0]["field"] == "name"


def test_app_error(client: TestClient) -> None:
    response = client.get("/api/_test/app-error")
    assert response.status_code == 409
    assert response.json() == {"error": {"code": "TEAPOT_BUSY", "message": "The teapot is busy."}}


def test_unexpected_error_hides_trace(client: TestClient) -> None:
    response = client.get("/api/_test/boom")
    assert response.status_code == 500
    assert response.json()["error"]["code"] == "INTERNAL_ERROR"
    assert "secret internal detail" not in response.text
    assert "Traceback" not in response.text
    assert "X-Request-ID" in response.headers


def test_request_id(client: TestClient) -> None:
    kept = client.get("/api/health", headers={"X-Request-ID": "abc-123"})
    assert kept.headers["X-Request-ID"] == "abc-123"
    generated = client.get("/api/health", headers={"X-Request-ID": "bad id!"})
    assert generated.headers["X-Request-ID"] != "bad id!"
    assert len(generated.headers["X-Request-ID"]) == 36


def test_rate_limited(client: TestClient) -> None:
    limiter.enabled = True
    limiter.reset()
    assert client.get("/api/_test/limited").status_code == 200
    response = client.get("/api/_test/limited")
    assert response.status_code == 429
    assert response.json()["error"]["code"] == "RATE_LIMITED"
    assert "X-Request-ID" in response.headers


def test_http_401_maps_to_not_authenticated(client: TestClient) -> None:
    response = client.get("/api/_test/unauthenticated")
    assert response.status_code == 401
    assert response.json()["error"]["code"] == "NOT_AUTHENTICATED"


def test_http_exception_keeps_documented_code(client: TestClient) -> None:
    response = client.get("/api/_test/coded")
    assert response.status_code == 403
    assert response.json()["error"] == {
        "code": "ADMIN_ONLY",
        "message": "Only the organizer can do that.",
    }


def test_validation_keeps_fields_named_like_locations(client: TestClient) -> None:
    response = client.post(
        "/api/_test/validate", json={"name": "Camille", "path": "x"}, headers=CSRF
    )
    assert response.status_code == 422
    assert [f["field"] for f in response.json()["error"]["fields"]] == ["path"]
