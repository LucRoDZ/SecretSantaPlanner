import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui/Toast";
import { t } from "@/lib/i18n";
import type { GroupDetail } from "@/lib/types";
import { ME_QUERY_KEY } from "@/lib/session";
import { WaitingRoom } from "./WaitingRoom";

const push = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace: vi.fn() }),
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
  budget_min: null,
  budget_max: 25,
  currency: "EUR",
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
  push.mockReset();
  window.localStorage.clear();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("WaitingRoom", () => {
  it("shows the group, its count, its tiles and one h1", async () => {
    fetchMock.mockImplementation(() => reply(200, group));
    setup();
    expect(await screen.findByText("Louise")).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1, name: "Family" })).toBeInTheDocument();
    expect(screen.getByText(t("waitingRoom.moreNeeded", { count: 1 }))).toBeInTheDocument();
    expect(screen.getByText("Dec 24")).toBeInTheDocument();
    expect(screen.getByText("€25 max")).toBeInTheDocument();
  });

  it("sends the organiser to the invite screen to share the link", async () => {
    fetchMock.mockImplementation(() => reply(200, group));
    setup();
    await userEvent.click(await screen.findByRole("button", { name: t("waitingRoom.share") }));
    expect(push).toHaveBeenCalledWith("/groups/g1/invite");
    expect(screen.getByRole("link", { name: t("waitingRoom.shareAgain") })).toHaveAttribute(
      "href",
      "/groups/g1/invite",
    );
    expect(screen.getByRole("link", { name: t("waitingRoom.settings") })).toHaveAttribute(
      "href",
      "/groups/g1/settings",
    );
  });

  it("says when the group is ready to draw", async () => {
    const third = { ...group.members[1], user_id: "u3", display_name: "Marc" };
    fetchMock.mockImplementation(() => reply(200, { ...group, members: [...group.members, third] }));
    setup();
    expect(await screen.findByText(t("waitingRoom.readyToDraw"))).toBeInTheDocument();
    expect(screen.getByRole("button", { name: t("draw.start") })).toBeEnabled();
  });

  it("opens the wishlist editor from its row", async () => {
    fetchMock.mockImplementation(() => reply(200, group));
    setup();
    await userEvent.click(await screen.findByRole("button", { name: new RegExp(t("waitingRoom.wishlistLabel")) }));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });

  it("shows the days to go over the photo", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 11, 6, 15, 0) });
    fetchMock.mockImplementation(() => reply(200, group));
    setup();
    expect(await screen.findByText(t("group.daysToGo", { count: 18 }))).toBeInTheDocument();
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

  it("offers a retry when the group cannot be loaded", async () => {
    fetchMock.mockImplementationOnce(() => reply(403, { error: { code: "FORBIDDEN", message: "Nope." } }));
    fetchMock.mockImplementation(() => reply(200, group));
    setup();
    expect(await screen.findByText(t("waitingRoom.loadFailed"))).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: t("groups.retry") }));
    expect(await screen.findByText("Louise")).toBeInTheDocument();
  });

  it("lets the organiser start the draw only with enough people", async () => {
    fetchMock.mockImplementation(() => reply(200, group));
    setup();
    expect(await screen.findByRole("button", { name: t("draw.needMorePerson") })).toBeDisabled();
  });

  it("hides the draw button from members", async () => {
    fetchMock.mockImplementation(() => reply(200, { ...group, is_admin: false }));
    setup();
    await screen.findByText("Louise");
    expect(screen.queryByRole("button", { name: t("draw.start") })).toBeNull();
  });

  it("sends everyone to the reveal when the group becomes drawn", async () => {
    vi.useFakeTimers();
    let current: unknown = group;
    fetchMock.mockImplementation(() => reply(200, current));
    setup();
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(push).not.toHaveBeenCalled();
    current = { ...group, status: "drawn", is_admin: false, drawn_at: "2026-12-01T10:00:00Z" };
    await act(() => vi.advanceTimersByTimeAsync(5000));
    await act(() => vi.advanceTimersByTimeAsync(50));
    expect(push).toHaveBeenCalledTimes(1);
    expect(push).toHaveBeenCalledWith("/groups/g1/reveal");
  });

  const drawn = {
    ...group,
    status: "drawn",
    has_opened: true,
    opened_count: 1,
    drawn_at: "2026-12-01T10:00:00Z",
  };

  it("does not bounce back to the reveal when opened on an unopened drawn group", async () => {
    fetchMock.mockImplementation(() => reply(200, { ...drawn, has_opened: false }));
    setup();
    const link = await screen.findByRole("link", { name: t("draw.openGift") });
    expect(link).toHaveAttribute("href", "/groups/g1/reveal");
    expect(push).not.toHaveBeenCalled();
  });

  it("shows the draw status and opening progress to the organiser", async () => {
    fetchMock.mockImplementation(() => reply(200, drawn));
    setup();
    expect(await screen.findByText(t("draw.doneTitle"))).toBeInTheDocument();
    expect(screen.getByRole("link", { name: t("draw.seeAgain") })).toHaveAttribute("href", "/groups/g1/reveal");
    expect(screen.getByText(t("draw.openedOf", { opened: 1, total: 2 }))).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });

  it("shows no progress to a member", async () => {
    fetchMock.mockImplementation(() => reply(200, { ...drawn, is_admin: false, opened_count: null }));
    setup();
    expect(await screen.findByText(t("draw.doneTitle"))).toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).toBeNull();
    expect(screen.queryByRole("button", { name: t("draw.cancel") })).toBeNull();
  });

  it("says when everyone has opened", async () => {
    fetchMock.mockImplementation(() => reply(200, { ...drawn, opened_count: 2 }));
    setup();
    expect(await screen.findByText(t("draw.allOpened"))).toBeInTheDocument();
  });

  it("opens the cancel confirmation for the organiser", async () => {
    fetchMock.mockImplementation(() => reply(200, drawn));
    setup();
    const cancel = await screen.findByRole("button", { name: t("draw.cancel") });
    cancel.click();
    expect(await screen.findByText(t("draw.cancelConsequence"))).toBeInTheDocument();
  });

  it("shows the cancelled banner on an open group", async () => {
    fetchMock.mockImplementation(() => reply(200, { ...group, draw_cancelled_at: "2026-12-02T10:00:00Z" }));
    setup();
    await waitFor(() => expect(screen.getByText(t("draw.cancelledBanner"))).toBeInTheDocument());
  });
});
