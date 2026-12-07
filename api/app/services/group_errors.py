"""Error codes of the groups API (spec 12.1, 12.2). Messages in the 19.3 voice: cause + action."""

from app.core.errors import AppError


def group_not_found() -> AppError:
    # RG20: also what a non-member gets, so a group's existence never leaks.
    return AppError(404, "GROUP_NOT_FOUND", "We can't find that Secret Santa. Check the link.")


def admin_only() -> AppError:
    return AppError(403, "ADMIN_ONLY", "Only the organiser can do that.")


def too_many_groups() -> AppError:
    return AppError(
        409, "TOO_MANY_GROUPS", "You already run 20 Secret Santas. Delete an old one first."
    )


def group_locked() -> AppError:
    return AppError(
        409,
        "GROUP_LOCKED",
        "The draw has happened, so only the name and message can change. "
        "Cancel the draw to edit the rest.",
    )


def invite_invalid() -> AppError:
    return AppError(
        404,
        "INVITE_INVALID",
        "This invite link doesn't work anymore. Ask the organiser for a new one.",
    )


def already_member() -> AppError:
    return AppError(409, "ALREADY_MEMBER", "You're already in this Secret Santa.")


def group_drawn() -> AppError:
    return AppError(
        409,
        "GROUP_DRAWN",
        "The draw has already happened, so the group is locked. "
        "The organiser can cancel the draw to change it.",
    )


def group_full() -> AppError:
    return AppError(409, "GROUP_FULL", "This Secret Santa is full: 50 people is the limit.")


def admin_cannot_leave() -> AppError:
    return AppError(
        409,
        "ADMIN_CANNOT_LEAVE",
        "You run this Secret Santa, so you can't leave it. Delete the group instead.",
    )


def member_not_found() -> AppError:
    return AppError(404, "MEMBER_NOT_FOUND", "That person isn't in this Secret Santa anymore.")


def not_enough_members() -> AppError:
    return AppError(
        409, "NOT_ENOUGH_MEMBERS", "A draw needs at least 3 people. Share the link to get more in."
    )


def group_not_drawn() -> AppError:
    return AppError(
        409, "GROUP_NOT_DRAWN", "There's no draw yet. Wait for the organiser to start it."
    )
