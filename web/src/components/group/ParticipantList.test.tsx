import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n";
import type { Member } from "@/lib/types";
import { ParticipantList } from "./ParticipantList";

const member = (id: string, name: string, extra: Partial<Member> = {}): Member => ({
  user_id: id,
  display_name: name,
  avatar_url: null,
  is_admin: false,
  is_deleted: false,
  has_wishlist: false,
  ...extra,
});

const members = [
  member("u1", "Camille", { is_admin: true }),
  member("u2", "Louise"),
  member("u3", "ignored", { is_deleted: true }),
];

describe("ParticipantList", () => {
  it("shows names, the organiser badge, You and deleted users", () => {
    render(<ParticipantList members={members} meId="u2" />);
    const camille = screen.getByText("Camille").closest("li") as HTMLElement;
    expect(within(camille).getByText(t("group.adminBadge"))).toBeInTheDocument();
    const louise = screen.getByText("Louise").closest("li") as HTMLElement;
    expect(within(louise).getByText(t("group.you"))).toBeInTheDocument();
    expect(screen.getByText(t("common.deletedUser"))).toBeInTheDocument();
    expect(screen.queryByText("ignored")).not.toBeInTheDocument();
  });

  it("offers removal on every row but the caller's own", async () => {
    const onRemove = vi.fn();
    render(<ParticipantList members={members} meId="u1" canRemove onRemove={onRemove} />);
    expect(
      screen.queryByRole("button", { name: t("waitingRoom.removeMember", { name: "Camille" }) }),
    ).not.toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", { name: t("waitingRoom.removeMember", { name: "Louise" }) }),
    );
    expect(onRemove).toHaveBeenCalledWith(members[1]);
  });

  it("shows no removal button when the caller cannot remove", () => {
    render(<ParticipantList members={members} meId="u1" onRemove={vi.fn()} />);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });
});
