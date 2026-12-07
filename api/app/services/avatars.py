"""Profile photos (RG3, task 2.3). Contract (phase 2): signatures fixed, 2.3 writes the bodies."""

MAX_AVATAR_BYTES = 5 * 1024 * 1024
AVATAR_SIZE = 256
THUMB_SIZE = 64
MEDIA_PREFIX = "/api/media/avatars"


def save_avatar(data: bytes) -> str:
    """Validates the real content (JPEG, PNG or WebP, at most MAX_AVATAR_BYTES, no decompression
    bomb), crops to a centred square, writes <name>.webp (256 px) and <name>-64.webp (64 px)
    without metadata under settings.avatar_dir, and returns <name> (random, URL-safe).
    Invalid input: AppError(422, "INVALID_IMAGE", <message in the 19.3 voice>)."""
    raise NotImplementedError


def delete_avatar(name: str | None) -> None:
    """Removes both files of <name>; no error if they are missing or name is None."""
    raise NotImplementedError


def avatar_url(name: str | None) -> str | None:
    """f"{MEDIA_PREFIX}/{name}.webp", or None."""
    return f"{MEDIA_PREFIX}/{name}.webp" if name else None
