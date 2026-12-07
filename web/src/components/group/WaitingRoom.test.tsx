import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui/Toast";
import { t } from "@/lib/i18n";
import type { GroupDetail } from "@/lib/types";
import { ME_QUERY_KEY } from "@/lib/session";
import { WaitingRoom } from "./WaitingRoom";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/groups/g1",
}));

beforeAll(() => {
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
    onchange: null,
  })) as unknown as typeof window.matchMedia;
  window.IntersectionObserver ??= class {
    observe() {}
    disconnect() {}
    unobserve() {}
    takeRecords() {
      return [];
    }
  } as unknown as typeof IntersectionObserver;
});

const group: GroupDetail = {
  id: "g1",
  name: "Family",
  description: "Be kind",
  exchange_date: "2026-12-24",
  max_budget_euros: 25,
  theme: "pine",
  status: "open",
  is_admin: true,
  invite_code: "abc123",
  my_wishlist: null,
  draw_cancelled_at: null,
  drawn_at: null,
  opened_count: null,
  has_opened: false,
  members: [
    { user_id: "u1", display_name: "Camille", avatar_url: null, is_admin: true, is_deleted: false, has_wishlist: false },
    { user_id: "u2", display_name: "Louise", avatar_url: null, is_admin: false, is_deleted: false, has_wishlist: false },
  ],
} as GroupDetail;

const fetchMock = vi.fn();
const reply = (status: number, body?: unknown) =>
  Promise.resolve(new Response(body === undefined ? null : JSON.stringify(body), { status }));

function setup() {
  const client = new QueryClient();
  client.setQueryData(ME_QUERY_KEY, { id: "u1", pseudo: "camille", avatar_url: null });
  render(
    <QueryClientProvider client={client}>
      <ToastProvider>
        <WaitingRoom groupId="g1" />
      </ToastProvider>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("WaitingRoom", () => {
  it("shows the group, its participants and the invite button", async () => {
    fetchMock.mockImplementation(() => reply(200, group));
    setup();
    expect(await screen.findByText("Louise")).toBeInTheDocument();
    expect(screen.getByText(t("waitingRoom.statusOpen"))).toBeInTheDocument();
    expect(screen.getByText(/Dec 24/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: t("group.invite") })).toBeInTheDocument();
  });

  it("asks a lone organiser to share the link", async () => {
    fetchMock.mockImplementation(() => reply(200, { ...group, members: [group.members[0]] }));
    setup();
    expect(await screen.findByText(t("waitingRoom.aloneTitle"))).toBeInTheDocument();
  });

  it("polls the group every 5 seconds", async () => {
    vi.useFakeTimers();
    fetchMock.mockImplementation(() => reply(200, group));
    setup();
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await act(() => vi.advanceTimersByTimeAsync(5000));
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("points back to the list when the group is gone", async () => {
    fetchMock.mockImplementation(() =>
      reply(404, { error: { code: "GROUP_NOT_FOUND", message: "Gone." } }),
    );
    setup();
    expect(await screen.findByText(t("waitingRoom.notFoundTitle"))).toBeInTheDocument();
    expect(screen.getByRole("link", { name: t("waitingRoom.notFoundBack") })).toHaveAttribute(
      "href",
      "/groups",
    );
  });
});
