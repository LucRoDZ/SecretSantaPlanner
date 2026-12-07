import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n";
import { LeaveGroupSheet } from "./LeaveGroupSheet";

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
const reply = (status: number, body?: unknown) =>
  Promise.resolve(new Response(body === undefined ? null : JSON.stringify(body), { status }));
const fail = () => reply(409, { error: { code: "GROUP_DRAWN", message: "The draw is done, so nobody can leave." } });
const done = vi.fn();

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <LeaveGroupSheet groupId="g1" groupName="Family" meId="u2" open onOpenChange={() => {}} onLeft={done} />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  fetchMock.mockReset();
  done.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

describe("LeaveGroupSheet", () => {
  it("calls the API on confirmation", async () => {
    fetchMock.mockReturnValue(reply(204));
    setup();
    await userEvent.click(await screen.findByRole("button", { name: t("waitingRoom.leaveConfirm") }));
    await waitFor(() => expect(done).toHaveBeenCalled());
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/groups/g1/members/u2");
    expect(init.method).toBe("DELETE");
  });

  it("shows the sheet title and consequence", async () => {
    setup();
    expect(await screen.findByText(t("waitingRoom.leaveConsequence"))).toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: t("waitingRoom.leaveTitle", { name: "Family" }) })).toBeInTheDocument();
  });

  it("shows a loading state while the call runs", async () => {
    fetchMock.mockReturnValue(new Promise(() => {}));
    setup();
    await userEvent.click(await screen.findByRole("button", { name: t("waitingRoom.leaveConfirm") }));
    const busy = (await screen.findByText(t("ui.loading"))).closest("button");
    expect(busy).toHaveAttribute("aria-busy", "true");
    expect(done).not.toHaveBeenCalled();
  });

  it("shows the API error as is and stays open", async () => {
    fetchMock.mockReturnValue(fail());
    setup();
    await userEvent.click(await screen.findByRole("button", { name: t("waitingRoom.leaveConfirm") }));
    expect(await screen.findByRole("alert")).toHaveTextContent("The draw is done, so nobody can leave.");
    expect(done).not.toHaveBeenCalled();
  });
});
