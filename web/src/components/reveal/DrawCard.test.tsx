import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n";
import type { Reveal } from "@/lib/types";
import { DrawCard } from "./DrawCard";

const base: Reveal = {
  receiver: { user_id: "u2", display_name: "Camille", avatar_url: null, is_deleted: false },
  receiver_wishlist: "A good book\nWool socks",
  budget_min: null,
  budget_max: 25,
  currency: "EUR",
};

describe("DrawCard", () => {
  it("shows the name as a level 2 heading, budget and ideas", () => {
    render(<DrawCard reveal={base} onDone={vi.fn()} />);
    expect(screen.getByRole("heading", { level: 2, name: "Camille" })).toBeInTheDocument();
    expect(screen.getByText(t("reveal.givingTo"))).toBeInTheDocument();
    expect(screen.getByText("Your mission: find Camille something for €25 or less.")).toBeInTheDocument();
    expect(screen.getByText(/A good book/)).toHaveClass("whitespace-pre-line");
    expect(screen.getByRole("img")).toHaveTextContent("C");
  });

  it("moves focus to the receiver's name so it is announced", () => {
    render(<DrawCard reveal={base} onDone={vi.fn()} />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveFocus();
  });

  it("uses the photo when there is one", () => {
    const reveal = { ...base, receiver: { ...base.receiver, avatar_url: "/a.png" } };
    render(<DrawCard reveal={reveal} onDone={vi.fn()} />);
    expect(screen.getByRole("img")).toHaveAttribute("src", "/a.png");
  });

  it("shows the empty state without ideas and the no-budget mission", () => {
    render(<DrawCard reveal={{ ...base, receiver_wishlist: null, budget_max: null }} onDone={vi.fn()} />);
    expect(screen.getByText(t("reveal.noIdeas"))).toBeInTheDocument();
    expect(screen.getByText(t("reveal.noIdeasTitle"))).toBeInTheDocument();
    expect(screen.getByText("Your mission: find Camille something they'll love.")).toBeInTheDocument();
  });

  it("names a deleted account", () => {
    const reveal = { ...base, receiver: { ...base.receiver, display_name: "Camille", is_deleted: true } };
    render(<DrawCard reveal={reveal} onDone={vi.fn()} />);
    expect(screen.getByRole("heading", { level: 2, name: t("common.deletedUser") })).toBeInTheDocument();
  });

  it("calls onDone from Got it", async () => {
    const onDone = vi.fn();
    render(<DrawCard reveal={base} onDone={onDone} />);
    await userEvent.click(screen.getByRole("button", { name: t("reveal.gotIt") }));
    expect(onDone).toHaveBeenCalled();
  });
});
