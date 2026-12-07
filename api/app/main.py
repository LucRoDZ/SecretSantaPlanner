import logging
import mimetypes
import re
import time
import uuid
from collections.abc import Awaitable, Callable
from pathlib import Path
from typing import Annotated

from fastapi import Depends, FastAPI, Request, Response
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from slowapi.middleware import SlowAPIMiddleware
from sqlalchemy import text
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.db import get_db
from app.core.errors import internal_error_response, register_error_handlers
from app.core.logging import setup_logging
from app.core.ratelimit import limiter
from app.core.security import require_csrf
from app.routers import auth, draw, groups, invites, me, members
from app.services.avatars import MEDIA_PREFIX

setup_logging(settings.log_level)
access_log = logging.getLogger("app.access")
_SAFE_ID = re.compile(r"^[A-Za-z0-9._-]{1,64}$")

app = FastAPI(
    title="Secret Santa Planner",
    openapi_url="/api/openapi.json",
    docs_url="/api/docs",
    dependencies=[Depends(require_csrf)],
)
app.state.limiter = limiter
register_error_handlers(app)
# Added first so it sits inside request_context: its 429s get logged and carry X-Request-ID.
app.add_middleware(SlowAPIMiddleware)


@app.middleware("http")
async def request_context(
    request: Request, call_next: Callable[[Request], Awaitable[Response]]
) -> Response:
    incoming = request.headers.get("x-request-id", "")
    request_id = incoming if _SAFE_ID.match(incoming) else str(uuid.uuid4())
    start = time.perf_counter()
    try:
        response = await call_next(request)
    except Exception:
        access_log.error("unhandled exception", exc_info=True, extra={"request_id": request_id})
        response = internal_error_response()
    response.headers["X-Request-ID"] = request_id
    access_log.info(
        "request",
        extra={
            "method": request.method,
            "path": request.url.path,
            "status": response.status_code,
            "duration_ms": round((time.perf_counter() - start) * 1000, 2),
            "request_id": request_id,
        },
    )
    return response


@app.get("/api/health")
def health(db: Annotated[Session, Depends(get_db)]) -> JSONResponse:
    try:
        db.execute(text("SELECT 1"))
    except OperationalError:
        return JSONResponse(status_code=503, content={"status": "degraded", "db": "down"})
    return JSONResponse(content={"status": "ok", "db": "ok"})


app.include_router(auth.router)
app.include_router(me.router)
app.include_router(groups.router)
app.include_router(members.router)
app.include_router(invites.router)
app.include_router(draw.router)

# Avatars: random file names, served read-only from the volume (D8). Slim images lack
# /etc/mime.types, so .webp would otherwise go out as application/octet-stream.
mimetypes.add_type("image/webp", ".webp")
Path(settings.avatar_dir).mkdir(parents=True, exist_ok=True)
app.mount(MEDIA_PREFIX, StaticFiles(directory=settings.avatar_dir), name="avatars")
