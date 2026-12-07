import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n";
import type { GroupDetail, Reveal } from "@/lib/types";
import RevealPage from "./page";

const nav = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => nav,
  useParams: () => ({ id: "g1" }),
  usePathname: () => "/groups/g1/reveal",
}));
vi.mock("framer-motion", async (importOriginal) => ({
  ...(await importOriginal<typeof import("framer-motion")>()),
  useReducedMotion: () => true,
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
});

const drawn = {
  id: "g1",
  name: "Family",
  theme: "pine",
  status: "drawn",
  has_opened: false,
  budget_min: null,
  budget_max: 25,
  currency: "EUR",
  members: [],
} as unknown as GroupDetail;

const reveal: Reveal = {
  receiver: { user_id: "u2", display_name: "Louise", avatar_url: null, is_deleted: false },
  receiver_wishlist: null,
  budget_min: null,
  budget_max: 25,
  currency: "EUR",
};

const fetchMock = vi.fn();
const json = (body: unknown, status = 200) => Promise.resolve(new Response(JSON.stringify(body), { status }));

function mockApi(group: GroupDetail) {
  fetchMock.mockImplementation((url: string) =>
    String(url).endsWith("/reveal") ? json(reveal) : json(group),
  );
}
const revealCalls = () => fetchMock.mock.calls.filter(([u]) => String(u).endsWith("/reveal")).length;

function setup() {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <RevealPage />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  fetchMock.mockReset();
  nav.push.mockReset();
  nav.replace.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

describe("reveal page", () => {
  it("first pass: tap opens the gift, then shows the card", async () => {
    mockApi(drawn);
    setup();
    await userEvent.click(await screen.findByRole("button", { name: t("reveal.tapToOpen") }));
    expect(await screen.findByRole("heading", { level: 2, name: "Louise" })).toBeInTheDocument();
    expect(revealCalls()).toBe(1);
    await userEvent.click(screen.getByRole("button", { name: t("reveal.gotIt") }));
    expect(nav.push).toHaveBeenCalledWith("/groups/g1");
  });

  it("already opened: shows the card directly, revealing once", async () => {
    mockApi({ ...drawn, has_opened: true });
    setup();
    expect(await screen.findByRole("heading", { level: 2, name: "Louise" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: t("reveal.tapToOpen") })).not.toBeInTheDocument();
    expect(revealCalls()).toBe(1);
  });

  it("open group: redirects to the group page", async () => {
    mockApi({ ...drawn, status: "open" });
    setup();
    await waitFor(() => expect(nav.replace).toHaveBeenCalledWith("/groups/g1"));
    expect(revealCalls()).toBe(0);
  });

  it("shows an error with a retry when the reveal fails", async () => {
    fetchMock.mockImplementation((url: string) =>
      String(url).endsWith("/reveal")
        ? json({ error: { code: "INTERNAL", message: "boom" } }, 500)
        : json({ ...drawn, has_opened: true }),
    );
    setup();
    expect(await screen.findByText(t("reveal.error"))).toBeInTheDocument();
    expect(screen.getByRole("button", { name: t("reveal.retry") })).toBeInTheDocument();
  });
});
