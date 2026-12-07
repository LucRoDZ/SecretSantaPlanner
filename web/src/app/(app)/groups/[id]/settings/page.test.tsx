import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui/Toast";
import { t } from "@/lib/i18n";
import SettingsPage from "./page";

const nav = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => nav,
  useParams: () => ({ id: "g1" }),
  usePathname: () => "/groups/g1/settings",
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
  description: null,
  theme: "red",
  status: "open",
  is_admin: true,
  invite_code: "abc123",
  exchange_date: null,
  budget_min: null,
  budget_max: 30,
  currency: "EUR",
  members: [],
};

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <ToastProvider>
        <SettingsPage />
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

describe("group settings page", () => {
  it("shows the fields of the creation and the invitation actions", async () => {
    fetchMock.mockReturnValue(reply(200, group));
    setup();
    expect(await screen.findByRole("heading", { level: 1, name: t("groupSettings.title") })).toBeInTheDocument();
    expect(screen.getByLabelText(t("groupForm.nameLabel"))).toHaveValue("Family");
    expect(screen.getByRole("radio", { name: t("groupForm.budgetMax") })).toBeChecked();
    expect(screen.getByRole("button", { name: t("groupSettings.regenerate") })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: t("groupSettings.delete") })).toBeInTheDocument();
  });

  it("sends only the name and the message after the draw", async () => {
    fetchMock.mockReturnValue(reply(200, { ...group, status: "drawn" }));
    setup();
    const user = userEvent.setup();
    const name = await screen.findByLabelText(t("groupForm.nameLabel"));
    await user.clear(name);
    await user.type(name, "Cousins");
    fetchMock.mockClear();
    fetchMock.mockReturnValue(reply(200, { ...group, status: "drawn", name: "Cousins" }));
    await user.click(screen.getByRole("button", { name: t("groupSettings.submit") }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/groups/g1");
    expect(init.method).toBe("PATCH");
    expect(JSON.parse(init.body)).toEqual({ name: "Cousins", description: null });
  });

  it("sends a non-organiser back to the group", async () => {
    fetchMock.mockReturnValue(reply(200, { ...group, is_admin: false, invite_code: null }));
    setup();
    await waitFor(() => expect(nav.replace).toHaveBeenCalledWith("/groups/g1"));
  });
});
