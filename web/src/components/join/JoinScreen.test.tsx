import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n";
import { JoinScreen } from "./JoinScreen";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status });
}

const preview = {
  admin_pseudo: "marie",
  group_id: null,
  group_name: "Cousins 2026",
  is_member: false,
  member_count: 4,
  status: "open",
  theme: "pine",
  exchange_date: "2026-12-24",
  budget_min: null,
  budget_max: 30,
  currency: "EUR",
};
const user = { id: "u1", pseudo: "lucas" };

let previewResponse: () => Response;
let meResponse: () => Response;
let joinResponse: () => Response;
const fetchMock = vi.fn(async (path: string) => {
  if (path === "/api/auth/me") return meResponse();
  if (path.endsWith("/join")) return joinResponse();
  return previewResponse();
});

function renderScreen() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <JoinScreen code="abc123" />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  push.mockReset();
  fetchMock.mockClear();
  vi.stubGlobal("fetch", fetchMock);
  previewResponse = () => json(200, preview);
  meResponse = () => json(200, user);
  joinResponse = () => json(201, { id: "g1" });
});

describe("JoinScreen", () => {
  it("visitor: preview and account buttons that come back to the link", async () => {
    meResponse = () => json(401, { error: { code: "UNAUTHENTICATED", message: "no" } });
    renderScreen();
    expect(await screen.findByText("Cousins 2026")).toBeInTheDocument();
    expect(screen.getByText(t("join.organisedBy", { name: "marie" }))).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "Cousins 2026" })).toBeInTheDocument();
    expect(screen.getByText(t("join.participants", { count: 4 }))).toBeInTheDocument();
    expect(screen.getByText("€30 max")).toBeInTheDocument();
    expect(screen.getByText("Dec 24")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: t("join.createAccount") })).toHaveAttribute(
      "href",
      "/register?next=%2Fjoin%2Fabc123",
    );
    expect(screen.getByRole("link", { name: t("join.logIn") })).toHaveAttribute(
      "href",
      "/login?next=%2Fjoin%2Fabc123",
    );
  });

  it("logged in: prefilled name, joins and goes to the group", async () => {
    renderScreen();
    const field = await screen.findByLabelText(t("join.displayNameLabel"));
    expect(field).toHaveValue("lucas");
    const u = userEvent.setup();
    await u.clear(field);
    await u.type(field, "Lulu");
    await u.click(screen.getByRole("button", { name: t("join.submit") }));
    await waitFor(() => expect(push).toHaveBeenCalledWith("/groups/g1"));
    const call = fetchMock.mock.calls.find(([p]) => String(p).endsWith("/join"));
    expect(call).toBeDefined();
  });

  it("refuses a name that is too short without calling the API", async () => {
    renderScreen();
    const field = await screen.findByLabelText(t("join.displayNameLabel"));
    const u = userEvent.setup();
    await u.clear(field);
    await u.type(field, "L");
    await u.click(screen.getByRole("button", { name: t("join.submit") }));
    expect(await screen.findByText(t("join.displayNameInvalid"))).toBeInTheDocument();
    expect(fetchMock.mock.calls.some(([p]) => String(p).endsWith("/join"))).toBe(false);
  });

  it("switches to the drawn state when the API says so", async () => {
    joinResponse = () => json(409, { error: { code: "GROUP_DRAWN", message: "drawn" } });
    renderScreen();
    await screen.findByLabelText(t("join.displayNameLabel"));
    await userEvent.click(screen.getByRole("button", { name: t("join.submit") }));
    expect(await screen.findByText(t("join.drawn"))).toBeInTheDocument();
    expect(screen.queryByLabelText(t("join.displayNameLabel"))).not.toBeInTheDocument();
  });

  it("already a member: link to the group", async () => {
    previewResponse = () => json(200, { ...preview, is_member: true, group_id: "g9" });
    renderScreen();
    expect(await screen.findByText(t("join.alreadyMember"))).toBeInTheDocument();
    expect(screen.getByRole("link", { name: t("join.openGroup") })).toHaveAttribute(
      "href",
      "/groups/g9",
    );
    expect(screen.queryByLabelText(t("join.displayNameLabel"))).not.toBeInTheDocument();
  });

  it("drawn group: no form", async () => {
    previewResponse = () => json(200, { ...preview, status: "drawn" });
    renderScreen();
    expect(await screen.findByText(t("join.drawn"))).toBeInTheDocument();
    expect(screen.queryByLabelText(t("join.displayNameLabel"))).not.toBeInTheDocument();
  });

  it("full group: no form", async () => {
    previewResponse = () => json(200, { ...preview, member_count: 50 });
    renderScreen();
    expect(await screen.findByText(t("join.full", { max: 50 }))).toBeInTheDocument();
    expect(screen.queryByLabelText(t("join.displayNameLabel"))).not.toBeInTheDocument();
  });

  it("invalid link: error screen", async () => {
    previewResponse = () => json(404, { error: { code: "INVITE_INVALID", message: "no" } });
    renderScreen();
    expect(await screen.findByText(t("join.notFoundTitle"))).toBeInTheDocument();
  });

  it("network error: retry button", async () => {
    previewResponse = () => {
      throw new TypeError("offline");
    };
    renderScreen();
    expect(await screen.findByText(t("join.networkTitle"), {}, { timeout: 5000 })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: t("errorPages.retry") })).toBeInTheDocument();
  });
});
