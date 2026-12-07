"""Import every model so Base.metadata knows all tables (Alembic, tests)."""

from app.models.assignment import Assignment
from app.models.group import Group
from app.models.member import GroupMember
from app.models.session import UserSession
from app.models.user import User

__all__ = ["Assignment", "Group", "GroupMember", "User", "UserSession"]
