import uuid

from pydantic import BaseModel, Field


class UserOut(BaseModel):
    """`User` of the spec (12.2)."""

    id: uuid.UUID
    pseudo: str
    avatar_url: str | None


class LoginIn(BaseModel):
    pseudo: str = Field(max_length=20)
    password: str = Field(max_length=200)


class PasswordChangeIn(BaseModel):
    current_password: str = Field(max_length=200)
    new_password: str = Field(max_length=200)


class AccountDeleteIn(BaseModel):
    password: str = Field(max_length=200)
