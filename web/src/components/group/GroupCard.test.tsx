import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { GroupSummary } from "@/lib/types";
import { GroupCard } from "./GroupCard";

const base: GroupSummary = {
  id: "g1",
  name: "Flat 4B",
  theme: "red",
  status: "open",
  is_admin: true,
  max_budget_euros: 25,
  exchange_date: "2026-12-24",
  member_count: 2,
  member_preview_avatars: [
    { display_name: "Camille", avatar_url: null },
    { display_name: "Noé", avatar_url: null },
  ],
};

describe("GroupCard", () => {
  it("links to the group and shows name, status, budget and date", () => {
    render(<GroupCard group={base} />);
    expect(screen.getByRole("link")).toHaveAttribute("href", "/groups/g1");
    expect(screen.getByText("Flat 4B")).toBeInTheDocument();
    expect(screen.getByText("Open")).toBeInTheDocument();
    expect(screen.getByText(/Up to €25/)).toBeInTheDocument();
    expect(screen.getByText(/Dec 24/)).toBeInTheDocument();
  });

  it("shows no budget and no date when absent, and the drawn status", () => {
    render(
      <GroupCard
        group={{ ...base, max_budget_euros: null, exchange_date: null, status: "drawn" }}
      />,
    );
    expect(screen.getByText("No budget")).toBeInTheDocument();
    expect(screen.getByText("Drawn")).toBeInTheDocument();
    expect(screen.queryByText(/Dec/)).toBeNull();
  });
});
