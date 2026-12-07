import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui/Toast";
import { t } from "@/lib/i18n";
import InvitePage from "./page";

const nav = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => nav,
  useParams: () => ({ id: "g1" }),
  usePathname: () => "/groups/g1/invite",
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

const fetchMock = vi.fn();
const reply = (status: number, body: unknown) =>
  Promise.resolve(new Response(JSON.stringify(body), { status }));

const group = {
  id: "g1",
  name: "Family",
  theme: "red",
  status: "open",
  is_admin: true,
  invite_code: "abc123",
  exchange_date: null,
  budget_min: null,
  budget_max: 30,
  currency: "EUR",
  members: [{ is_deleted: false }],
};

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <ToastProvider>
        <InvitePage />
      </ToastProvider>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  fetchMock.mockReset();
  nav.replace.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

describe("invite page", () => {
  it("shows the ready screen to the organiser", async () => {
    fetchMock.mockReturnValue(reply(200, group));
    setup();
    expect(await screen.findByRole("heading", { name: t("invite.title") })).toBeInTheDocument();
    expect(screen.getByText("€30 max")).toBeInTheDocument();
    expect(nav.replace).not.toHaveBeenCalled();
  });

  it("sends a member who is not the organiser to the group", async () => {
    fetchMock.mockReturnValue(reply(200, { ...group, is_admin: false, invite_code: null }));
    setup();
    await waitFor(() => expect(nav.replace).toHaveBeenCalledWith("/groups/g1"));
  });

  it("sends a 404 to the group page", async () => {
    fetchMock.mockReturnValue(reply(404, { error: { code: "NOT_FOUND", message: "Not found." } }));
    setup();
    await waitFor(() => expect(nav.replace).toHaveBeenCalledWith("/groups/g1"));
  });
});
