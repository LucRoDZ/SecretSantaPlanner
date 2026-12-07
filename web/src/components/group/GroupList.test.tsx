import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { GroupSummary } from "@/lib/types";
import { GroupList } from "./GroupList";

function group(id: string, name: string): GroupSummary {
  return {
    id,
    name,
    theme: "pine",
    status: "open",
    is_admin: false,
    budget_min: null,
    budget_max: null,
    currency: "EUR",
    exchange_date: null,
    member_count: 1,
    member_preview_avatars: [{ display_name: "Camille", avatar_url: null }],
  };
}

function respond(body: unknown, status = 200) {
  return vi.fn().mockResolvedValue(
    new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }),
  );
}

function renderList() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <GroupList />
    </QueryClientProvider>,
  );
}

afterEach(() => vi.unstubAllGlobals());

describe("GroupList", () => {
  it("shows a static skeleton while loading", () => {
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));
    renderList();
    expect(screen.getByRole("status", { name: "Loading your groups" })).toBeInTheDocument();
  });

  it("shows the empty state with a create link", async () => {
    vi.stubGlobal("fetch", respond([]));
    renderList();
    expect(await screen.findByText("No Secret Santa yet")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "New Secret Santa" })).toHaveAttribute(
      "href",
      "/groups/new",
    );
  });

  it("shows one group", async () => {
    vi.stubGlobal("fetch", respond([group("a", "Office")]));
    renderList();
    expect(await screen.findByText("Office")).toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });

  it("shows several groups", async () => {
    vi.stubGlobal("fetch", respond([group("a", "Office"), group("b", "Cousins")]));
    renderList();
    expect(await screen.findByText("Cousins")).toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(2);
  });

  it("shows an error and retries", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response("{}", { status: 500 }))
      .mockResolvedValue(
        new Response(JSON.stringify([group("a", "Office")]), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      );
    vi.stubGlobal("fetch", fetchMock);
    renderList();
    await userEvent.click(await screen.findByRole("button", { name: "Try again" }));
    expect(await screen.findByText("Office")).toBeInTheDocument();
  });
});
