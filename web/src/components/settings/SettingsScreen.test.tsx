import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui/Toast";
import { t } from "@/lib/i18n";
import { ME_QUERY_KEY } from "@/lib/session";
import { SettingsScreen } from "./SettingsScreen";

const replace = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace, push: vi.fn() }),
  usePathname: () => "/settings",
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

const user = { id: "u1", pseudo: "alice", avatar_url: null };
const fetchMock = vi.fn();

function reply(status: number, body?: unknown) {
  return Promise.resolve(new Response(body === undefined ? null : JSON.stringify(body), { status }));
}
const apiError = (status: number, code: string, message: string) =>
  reply(status, { error: { code, message } });

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  client.setQueryData(ME_QUERY_KEY, user);
  render(
    <QueryClientProvider client={client}>
      <ToastProvider>
        <SettingsScreen />
      </ToastProvider>
    </QueryClientProvider>,
  );
  return client;
}

const photoInput = () => screen.getByLabelText(t("settings.changePhoto"), { selector: "input" });

beforeEach(() => {
  fetchMock.mockReset();
  replace.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

describe("SettingsScreen", () => {
  it("shows the pseudo and the avatar", () => {
    setup();
    expect(screen.getByText("alice", { selector: "span.shrink-0" })).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: t("ui.avatarAlt", { name: "alice" }) }),
    ).toBeInTheDocument();
  });

  it("uploads a photo and confirms", async () => {
    fetchMock.mockReturnValue(reply(200, { ...user, avatar_url: "/a.webp" }));
    const client = setup();
    await userEvent.upload(photoInput(), new File(["x"], "me.png", { type: "image/png" }));
    expect(await screen.findByText(t("settings.photoSaved"))).toBeInTheDocument();
    expect(fetchMock.mock.calls[0][0]).toBe("/api/me/avatar");
    expect((client.getQueryData(ME_QUERY_KEY) as typeof user).avatar_url).toBe("/a.webp");
  });

  it("shows INVALID_IMAGE under the photo", async () => {
    fetchMock.mockReturnValue(apiError(422, "INVALID_IMAGE", "Not a picture."));
    setup();
    await userEvent.upload(photoInput(), new File(["x"], "me.png", { type: "image/png" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Not a picture.");
  });

  it("puts WRONG_PASSWORD under the current password, then succeeds", async () => {
    setup();
    await userEvent.click(screen.getByRole("button", { name: t("settings.passwordRow") }));
    await userEvent.type(screen.getByLabelText(t("settings.currentPasswordLabel")), "badbadbad1");
    await userEvent.type(screen.getByLabelText(t("settings.newPasswordLabel")), "a-long-new-pass");
    fetchMock.mockReturnValueOnce(apiError(403, "WRONG_PASSWORD", "Not your password."));
    await userEvent.click(screen.getByRole("button", { name: t("settings.passwordSubmit") }));
    const current = screen.getByLabelText(t("settings.currentPasswordLabel"));
    await waitFor(() => expect(current).toHaveAccessibleDescription("Not your password."));
    fetchMock.mockReturnValueOnce(reply(204));
    await userEvent.click(screen.getByRole("button", { name: t("settings.passwordSubmit") }));
    expect(await screen.findByText(t("settings.passwordSaved"))).toBeInTheDocument();
    expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toEqual({
      current_password: "badbadbad1",
      new_password: "a-long-new-pass",
    });
  });

  it("logs out then goes home", async () => {
    fetchMock.mockReturnValue(reply(204));
    setup();
    await userEvent.click(screen.getByRole("button", { name: t("settings.logout") }));
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/"));
    expect(fetchMock.mock.calls[0][0]).toBe("/api/auth/logout");
  });

  it("shows that logging out is in progress and sends it once", async () => {
    let finish: (r: Response) => void = () => {};
    fetchMock.mockReturnValue(new Promise<Response>((resolve) => (finish = resolve)));
    setup();
    await userEvent.click(screen.getByRole("button", { name: t("settings.logout") }));
    const row = await screen.findByRole("button", { name: t("settings.loggingOut") });
    await userEvent.click(row);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    finish(new Response(null, { status: 204 }));
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/"));
  });

  it("deletes the account: wrong password, then success", async () => {
    setup();
    await userEvent.click(screen.getByRole("button", { name: t("settings.deleteRow") }));
    await userEvent.type(screen.getByLabelText(t("settings.deletePasswordLabel")), "nope-nope-1");
    fetchMock.mockReturnValueOnce(apiError(403, "WRONG_PASSWORD", "Not your password."));
    await userEvent.click(screen.getByRole("button", { name: t("settings.deleteConfirm") }));
    await waitFor(() =>
      expect(screen.getByLabelText(t("settings.deletePasswordLabel"))).toHaveAccessibleDescription(
        "Not your password.",
      ),
    );
    expect(replace).not.toHaveBeenCalled();
    fetchMock.mockReturnValueOnce(reply(204));
    await userEvent.click(screen.getByRole("button", { name: t("settings.deleteConfirm") }));
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/"));
    expect(fetchMock.mock.calls[1][1].method).toBe("DELETE");
  });
});
