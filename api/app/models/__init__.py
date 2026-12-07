"""Import every model so Base.metadata knows all tables (Alembic, tests)."""

from app.models.session import UserSession
from app.models.user import User

__all__ = ["User", "UserSession"]
