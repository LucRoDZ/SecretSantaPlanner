import logging
from typing import Any

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from slowapi.errors import RateLimitExceeded
from sqlalchemy.exc import OperationalError
from starlette.exceptions import HTTPException as StarletteHTTPException

logger = logging.getLogger("app.errors")


class AppError(Exception):
    def __init__(
        self,
        status_code: int,
        code: str,
        message: str,
        fields: list[dict[str, str]] | None = None,
    ) -> None:
        super().__init__(message)
        self.status_code = status_code
        self.code = code
        self.message = message
        self.fields = fields


def error_body(
    code: str, message: str, fields: list[dict[str, str]] | None = None
) -> dict[str, Any]:
    error: dict[str, Any] = {"code": code, "message": message}
    if fields is not None:
        error["fields"] = fields
    return {"error": error}


def internal_error_response() -> JSONResponse:
    return JSONResponse(
        status_code=500,
        content=error_body(
            "INTERNAL_ERROR",
            "That did not work, and the fault is ours. Give it another try in a moment.",
        ),
    )


async def _app_error(_: Request, exc: Exception) -> JSONResponse:
    assert isinstance(exc, AppError)
    return JSONResponse(
        status_code=exc.status_code, content=error_body(exc.code, exc.message, exc.fields)
    )


async def _validation_error(_: Request, exc: Exception) -> JSONResponse:
    assert isinstance(exc, RequestValidationError)
    fields = [
        {
            # loc[0] is the location (body, query, path...); the rest is the field path.
            "field": ".".join(str(p) for p in err["loc"][1:]),
            "message": str(err["msg"]),
        }
        for err in exc.errors()
    ]
    return JSONResponse(
        status_code=422,
        content=error_body("VALIDATION_ERROR", "Some fields need another look.", fields),
    )


async def _http_error(_: Request, exc: Exception) -> JSONResponse:
    assert isinstance(exc, StarletteHTTPException)
    detail = exc.detail
    if isinstance(detail, dict) and isinstance(detail.get("code"), str):
        # Raised as HTTPException(status, {"code": ..., "message": ...}): keep the documented code.
        code, message = detail["code"], str(detail.get("message", ""))
    elif exc.status_code == 401:
        code, message = "NOT_AUTHENTICATED", "Log in to keep going."
    elif exc.status_code == 403:
        code, message = "FORBIDDEN", "That isn't something you can do here."
    elif exc.status_code == 404:
        code, message = "NOT_FOUND", "We couldn't find that."
    elif exc.status_code == 405:
        code, message = "METHOD_NOT_ALLOWED", "That action isn't available here."
    else:
        code, message = (
            "HTTP_ERROR",
            f"The server refused this request (HTTP {exc.status_code}). Check it and try again.",
        )
    return JSONResponse(
        status_code=exc.status_code, content=error_body(code, message), headers=exc.headers
    )


async def _rate_limited(_: Request, __: Exception) -> JSONResponse:
    return JSONResponse(
        status_code=429,
        content=error_body("RATE_LIMITED", "Too many tries. Give it a minute and try again."),
    )


async def _db_down(request: Request, _: Exception) -> JSONResponse:
    if request.url.path == "/api/health":
        return JSONResponse(status_code=503, content={"status": "degraded", "db": "down"})
    return JSONResponse(
        status_code=503,
        content=error_body(
            "SERVICE_UNAVAILABLE", "We can't reach our data right now. Try again soon."
        ),
    )


async def _unexpected(_: Request, exc: Exception) -> JSONResponse:
    logger.error("unhandled exception", exc_info=exc)
    return internal_error_response()


def register_error_handlers(app: FastAPI) -> None:
    app.add_exception_handler(AppError, _app_error)
    app.add_exception_handler(RequestValidationError, _validation_error)
    app.add_exception_handler(StarletteHTTPException, _http_error)
    app.add_exception_handler(RateLimitExceeded, _rate_limited)
    app.add_exception_handler(OperationalError, _db_down)
    app.add_exception_handler(Exception, _unexpected)
