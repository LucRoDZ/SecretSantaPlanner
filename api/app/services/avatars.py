"""Profile photos (RG3, task 2.3). Contract (phase 2): signatures fixed, 2.3 writes the bodies."""

import io
import os
import secrets
import warnings
from pathlib import Path

from PIL import Image, ImageOps, UnidentifiedImageError

from app.core.config import settings
from app.core.errors import AppError

MAX_AVATAR_BYTES = 5 * 1024 * 1024
AVATAR_SIZE = 256
THUMB_SIZE = 64
MEDIA_PREFIX = "/api/media/avatars"
MAX_PIXELS = 40_000_000
ALLOWED_FORMATS = {"JPEG", "PNG", "WEBP"}

_INVALID_MESSAGE = "That file isn't a photo we can use. Try a JPEG, PNG or WebP under 5 MB."


def _invalid() -> AppError:
    return AppError(422, "INVALID_IMAGE", _INVALID_MESSAGE)


def _decode(data: bytes) -> Image.Image:
    if len(data) > MAX_AVATAR_BYTES:
        raise _invalid()
    Image.MAX_IMAGE_PIXELS = MAX_PIXELS
    try:
        with warnings.catch_warnings():
            warnings.simplefilter("error", Image.DecompressionBombWarning)
            with Image.open(io.BytesIO(data)) as probe:
                if probe.format not in ALLOWED_FORMATS:
                    raise _invalid()
                probe.verify()
            opened = Image.open(io.BytesIO(data))
            img = ImageOps.exif_transpose(opened)
            img.load()
    except AppError:
        raise
    except (
        UnidentifiedImageError,
        Image.DecompressionBombError,
        Image.DecompressionBombWarning,
        OSError,
        SyntaxError,
        ValueError,
    ) as exc:
        raise _invalid() from exc
    return img


def _write_atomic(path: Path, img: Image.Image) -> None:
    tmp = path.with_name(f".{path.name}.{secrets.token_hex(4)}.tmp")
    try:
        img.save(tmp, format="WEBP", quality=85)
        os.replace(tmp, path)
    finally:
        tmp.unlink(missing_ok=True)


def save_avatar(data: bytes) -> str:
    """Validates the real content (JPEG, PNG or WebP, at most MAX_AVATAR_BYTES, no decompression
    bomb), crops to a centred square, writes <name>.webp (256 px) and <name>-64.webp (64 px)
    without metadata under settings.avatar_dir, and returns <name> (random, URL-safe).
    Invalid input: AppError(422, "INVALID_IMAGE", <message in the 19.3 voice>)."""
    img = _decode(data)
    img = img.convert("RGBA" if "A" in img.getbands() else "RGB")
    img = ImageOps.fit(img, (AVATAR_SIZE, AVATAR_SIZE), Image.Resampling.LANCZOS)
    thumb = img.resize((THUMB_SIZE, THUMB_SIZE), Image.Resampling.LANCZOS)

    directory = Path(settings.avatar_dir)
    directory.mkdir(parents=True, exist_ok=True)
    name = secrets.token_urlsafe(16)
    try:
        _write_atomic(directory / f"{name}.webp", img)
        _write_atomic(directory / f"{name}-64.webp", thumb)
    except Exception:
        delete_avatar(name)
        raise
    return name


def delete_avatar(name: str | None) -> None:
    """Removes both files of <name>; no error if they are missing or name is None."""
    if not name:
        return
    if "/" in name or "\\" in name or ".." in name:
        raise ValueError("invalid avatar name")
    directory = Path(settings.avatar_dir)
    for suffix in (".webp", "-64.webp"):
        (directory / f"{name}{suffix}").unlink(missing_ok=True)


def avatar_url(name: str | None) -> str | None:
    """f"{MEDIA_PREFIX}/{name}.webp", or None."""
    return f"{MEDIA_PREFIX}/{name}.webp" if name else None
