import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n";
import { CancelDrawSheet } from "./CancelDrawSheet";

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
const onOpenChange = vi.fn();

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <CancelDrawSheet groupId="g1" open onOpenChange={onOpenChange} />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  fetchMock.mockReset();
  onOpenChange.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

describe("CancelDrawSheet", () => {
  it("states the consequence and cancels on confirmation", async () => {
    fetchMock.mockReturnValue(
      Promise.resolve(new Response(JSON.stringify({ id: "g1", status: "open", members: [] }), { status: 200 })),
    );
    setup();
    expect(await screen.findByText(t("draw.cancelConsequence"))).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: t("draw.cancelConfirm") }));
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
    expect(fetchMock.mock.calls[0][0]).toBe("/api/groups/g1/draw/cancel");
    expect(fetchMock.mock.calls[0][1].method).toBe("POST");
  });

  it("shows the API error", async () => {
    fetchMock.mockReturnValue(
      Promise.resolve(
        new Response(JSON.stringify({ error: { code: "GROUP_NOT_DRAWN", message: "There is no draw to cancel." } }), {
          status: 409,
        }),
      ),
    );
    setup();
    await userEvent.click(await screen.findByRole("button", { name: t("draw.cancelConfirm") }));
    expect(await screen.findByRole("alert")).toHaveTextContent("There is no draw to cancel.");
  });
});
