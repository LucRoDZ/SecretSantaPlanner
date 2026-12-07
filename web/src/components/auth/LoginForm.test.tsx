import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n";
import { LoginForm } from "./LoginForm";

const replace = vi.fn();
let params: Record<string, string> = {};

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
  useSearchParams: () => ({ get: (k: string) => params[k] ?? null }),
}));

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status });
}

let meResponse: () => Response;
let loginResponse: () => Response;
const fetchMock = vi.fn(async (path: string) =>
  path === "/api/auth/me" ? meResponse() : loginResponse(),
);

function renderForm() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <LoginForm />
    </QueryClientProvider>,
  );
}

async function submit() {
  const u = userEvent.setup();
  await u.type(screen.getByLabelText(t("auth.pseudoLabel")), "alice");
  await u.type(screen.getByLabelText(t("auth.passwordLabel")), "whatever it is");
  await u.click(screen.getByRole("button", { name: t("login.submit") }));
}

describe("LoginForm", () => {
  beforeEach(() => {
    params = {};
    replace.mockClear();
    meResponse = () => json(401, { error: { code: "UNAUTHENTICATED", message: "no" } });
    loginResponse = () => json(200, { id: 1, pseudo: "alice", avatar_url: null });
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("shows the API message on 401", async () => {
    loginResponse = () =>
      json(401, { error: { code: "INVALID_CREDENTIALS", message: "Wrong username or password." } });
    renderForm();
    await submit();
    expect(await screen.findByRole("alert")).toHaveTextContent("Wrong username or password.");
    expect(replace).not.toHaveBeenCalled();
  });

  it("shows the too-many-tries message on 429", async () => {
    loginResponse = () => json(429, { error: { code: "RATE_LIMITED", message: "Slow down." } });
    renderForm();
    await submit();
    expect(await screen.findByRole("alert")).toHaveTextContent(t("login.tooManyTries"));
  });

  it("shows the expired-session banner", () => {
    params = { expired: "1" };
    renderForm();
    expect(screen.getByText(t("login.sessionExpired"))).toBeInTheDocument();
  });

  it("redirects to next after login and keeps next in the register link", async () => {
    params = { next: "/groups/3" };
    renderForm();
    expect(screen.getByRole("link", { name: t("login.createAccountLink") })).toHaveAttribute(
      "href",
      "/register?next=%2Fgroups%2F3",
    );
    await submit();
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/groups/3"));
  });

  it("redirects at once when already logged in", async () => {
    meResponse = () => json(200, { id: 1, pseudo: "alice", avatar_url: null });
    renderForm();
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/groups"));
  });
});
