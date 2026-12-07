import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n";
import { StartDrawButton } from "./StartDrawButton";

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

function setup(memberCount: number) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <StartDrawButton groupId="g1" memberCount={memberCount} />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

describe("StartDrawButton", () => {
  it("is off under 3 people and says how many are missing", () => {
    setup(2);
    expect(screen.getByRole("button", { name: t("draw.needMorePerson") })).toBeDisabled();
    expect(screen.queryByRole("button", { name: t("draw.start") })).toBeNull();
  });

  it("counts several missing people", () => {
    setup(1);
    expect(screen.getByRole("button", { name: t("draw.needMorePeople", { count: 2 }) })).toBeDisabled();
  });

  it("is on at 3 people and opens the confirmation", async () => {
    setup(3);
    const button = screen.getByRole("button", { name: t("draw.start") });
    expect(button).toBeEnabled();
    await userEvent.click(button);
    expect(await screen.findByText(t("draw.confirmTitle"))).toBeInTheDocument();
  });

  it("confirms with one request, then shows the API error when the draw is refused", async () => {
    fetchMock.mockReturnValue(
      reply(409, { error: { code: "NOT_ENOUGH_MEMBERS", message: "Three people are needed to draw." } }),
    );
    setup(3);
    await userEvent.click(screen.getByRole("button", { name: t("draw.start") }));
    const confirm = await screen.findByRole("button", { name: t("draw.confirm") });
    await userEvent.click(confirm);
    expect(await screen.findByText("Three people are needed to draw.")).toBeInTheDocument();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(fetchMock.mock.calls[0][0]).toBe("/api/groups/g1/draw");
    expect(fetchMock.mock.calls[0][1].method).toBe("POST");
  });
});
