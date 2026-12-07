import io
from pathlib import Path

import pytest
from PIL import Image

from app.core.config import settings
from app.core.errors import AppError
from app.services.avatars import (
    MAX_AVATAR_BYTES,
    avatar_url,
    delete_avatar,
    save_avatar,
)


def make_image(fmt: str, size: tuple[int, int] = (300, 300), exif: bool = False) -> bytes:
    img = Image.new("RGB", size, (200, 30, 30))
    buf = io.BytesIO()
    kwargs: dict[str, object] = {}
    if exif:
        e = Image.Exif()
        e[0x010F] = "TestCamera"
        kwargs["exif"] = e
    img.save(buf, format=fmt, **kwargs)
    return buf.getvalue()


def open_saved(name: str, suffix: str = ".webp") -> Image.Image:
    return Image.open(Path(settings.avatar_dir) / f"{name}{suffix}")


@pytest.mark.parametrize("fmt", ["JPEG", "PNG", "WEBP"])
def test_accepted_formats(fmt: str) -> None:
    name = save_avatar(make_image(fmt))
    big, small = open_saved(name), open_saved(name, "-64.webp")
    assert big.format == "WEBP" and big.size == (256, 256)
    assert small.format == "WEBP" and small.size == (64, 64)
    delete_avatar(name)


def test_fake_png_refused() -> None:
    with pytest.raises(AppError) as e:
        save_avatar(b"this is just text")
    assert e.value.code == "INVALID_IMAGE"
    assert e.value.status_code == 422


def test_unsupported_real_format_refused() -> None:
    with pytest.raises(AppError):
        save_avatar(make_image("GIF"))


def test_too_big_refused() -> None:
    with pytest.raises(AppError) as e:
        save_avatar(b"0" * (MAX_AVATAR_BYTES + 1))
    assert e.value.code == "INVALID_IMAGE"


def test_exif_stripped() -> None:
    source = make_image("JPEG", exif=True)
    assert Image.open(io.BytesIO(source)).getexif()
    name = save_avatar(source)
    assert not open_saved(name).getexif()
    delete_avatar(name)


def test_non_square_cropped() -> None:
    name = save_avatar(make_image("PNG", size=(400, 200)))
    assert open_saved(name).size == (256, 256)
    delete_avatar(name)


def test_delete_idempotent() -> None:
    name = save_avatar(make_image("PNG"))
    delete_avatar(name)
    assert not (Path(settings.avatar_dir) / f"{name}.webp").exists()
    assert not (Path(settings.avatar_dir) / f"{name}-64.webp").exists()
    delete_avatar(name)
    delete_avatar(None)


def test_delete_refuses_path_tricks() -> None:
    with pytest.raises(ValueError):
        delete_avatar("../secret")
    with pytest.raises(ValueError):
        delete_avatar("a/b")


def test_avatar_url() -> None:
    assert avatar_url("abc") == "/api/media/avatars/abc.webp"
    assert avatar_url(None) is None
