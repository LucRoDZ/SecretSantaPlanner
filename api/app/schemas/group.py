"""Groups and members (spec 12.2). Strings are stripped; an empty optional text becomes None."""

import uuid
from datetime import date, datetime
from typing import Annotated, Literal

from pydantic import BaseModel, BeforeValidator, Field, StringConstraints

Theme = Literal["red", "pine", "graphite"]
# Amounts are whole units of the group currency (phase 7, D40).
Currency = Literal["EUR", "USD", "GBP", "CHF", "CAD", "AUD", "JPY", "SEK", "NOK", "DKK", "PLN"]
GroupStatus = Literal["open", "drawn"]

MAX_MEMBERS = 50  # RG7
MAX_ADMINISTERED_GROUPS = 20  # RG19
PREVIEW_AVATARS = 5  # GroupSummary.member_preview_avatars


def _blank_to_none(value: object) -> object:
    if isinstance(value, str) and not value.strip():
        return None
    return value


GroupName = Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=60)]
DisplayName = Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=30)]
Description = Annotated[
    Annotated[str, StringConstraints(strip_whitespace=True, max_length=280)] | None,
    BeforeValidator(_blank_to_none),
]
Wishlist = Annotated[
    Annotated[str, StringConstraints(strip_whitespace=True, max_length=1000)] | None,
    BeforeValidator(_blank_to_none),
]
Budget = Annotated[int | None, Field(ge=1, le=100000)]


class GroupCreate(BaseModel):
    """R11 body (F10)."""

    name: GroupName
    description: Description = None
    budget_min: Budget = None
    budget_max: Budget = None
    currency: Currency = "EUR"
    exchange_date: date | None = None
    theme: Theme = "red"


class GroupUpdate(BaseModel):
    """R13 body (F15). Only the fields sent are changed (model_fields_set); sending null clears
    description, budget_min, budget_max or exchange_date. name, theme and currency cannot be null.
    budget_min <= budget_max is checked on the merged values (422 on budget_min)."""

    name: GroupName | None = None
    description: Description = None
    budget_min: Budget = None
    budget_max: Budget = None
    currency: Currency | None = None
    exchange_date: date | None = None
    theme: Theme | None = None


class MemberPreview(BaseModel):
    display_name: str
    avatar_url: str | None


class GroupSummary(BaseModel):
    """R10 item (F19). member_preview_avatars: the first 5 members by joined_at."""

    id: uuid.UUID
    name: str
    status: GroupStatus
    theme: Theme
    budget_min: int | None
    budget_max: int | None
    currency: Currency
    exchange_date: date | None
    member_count: int
    member_preview_avatars: list[MemberPreview]
    is_admin: bool


class Member(BaseModel):
    """Never carries the wishlist itself (RG17), only whether there is one.
    is_deleted: the account was deleted (RG18); the web shows "Deleted user"."""

    user_id: uuid.UUID
    display_name: str
    avatar_url: str | None
    is_admin: bool
    has_wishlist: bool
    is_deleted: bool


class GroupDetail(BaseModel):
    """R11, R12, R13, R17. members ordered by joined_at.
    invite_code: admin only (None for others). my_wishlist: the caller's own wishlist.
    opened_count: admin only, once drawn (members with opened_at set), else None.
    has_opened: the caller has opened their gift (R22 called once since the last draw)."""

    id: uuid.UUID
    name: str
    description: str | None
    status: GroupStatus
    theme: Theme
    budget_min: int | None
    budget_max: int | None
    currency: Currency
    exchange_date: date | None
    invite_code: str | None
    is_admin: bool
    members: list[Member]
    my_wishlist: str | None
    drawn_at: datetime | None
    opened_count: int | None
    has_opened: bool
    draw_cancelled_at: datetime | None


class InviteCodeOut(BaseModel):
    """R15 response."""

    invite_code: str


class InvitePreview(BaseModel):
    """R16 response (F12): nothing more than this. is_member and group_id only make sense for a
    logged-in caller: group_id is set only when the caller is already a member (S08 link)."""

    group_name: str
    admin_pseudo: str
    member_count: int
    status: GroupStatus
    theme: Theme
    exchange_date: date | None
    budget_min: int | None
    budget_max: int | None
    currency: Currency
    is_member: bool
    group_id: uuid.UUID | None


class JoinIn(BaseModel):
    """R17 body (F13)."""

    display_name: DisplayName


class MemberUpdate(BaseModel):
    """R18 body. Only the fields sent are changed; wishlist null or blank clears it."""

    display_name: DisplayName | None = None
    wishlist: Wishlist = None


MIN_DRAW_MEMBERS = 3  # RG10


class RevealReceiver(BaseModel):
    user_id: uuid.UUID
    display_name: str
    avatar_url: str | None
    is_deleted: bool


class Reveal(BaseModel):
    """R22 response: only the caller's own receiver (RG12, RG17)."""

    receiver: RevealReceiver
    receiver_wishlist: str | None
    budget_min: int | None
    budget_max: int | None
    currency: Currency
