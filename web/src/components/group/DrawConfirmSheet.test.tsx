import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n";
import { DrawConfirmSheet } from "./DrawConfirmSheet";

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
      <DrawConfirmSheet groupId="g1" memberCount={5} open onOpenChange={onOpenChange} />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  fetchMock.mockReset();
  onOpenChange.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

describe("DrawConfirmSheet", () => {
  it("shows the head count and the warning", async () => {
    setup();
    expect(await screen.findByText(t("draw.confirmConsequence", { count: 5 }))).toBeInTheDocument();
  });

  it("shows a loading state while the draw runs, then closes", async () => {
    let resolve: (r: Response) => void = () => {};
    fetchMock.mockReturnValue(new Promise<Response>((r) => (resolve = r)));
    setup();
    await userEvent.click(await screen.findByRole("button", { name: t("draw.confirm") }));
    await waitFor(() => expect(screen.getByRole("button", { name: /draw the names|working/i })).toHaveAttribute("aria-busy", "true"));
    resolve(new Response(JSON.stringify({ id: "g1", status: "drawn", members: [] }), { status: 200 }));
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
  });

  it("shows the API error and stays open", async () => {
    fetchMock.mockReturnValue(
      Promise.resolve(
        new Response(JSON.stringify({ error: { code: "GROUP_DRAWN", message: "The names are already drawn." } }), {
          status: 409,
        }),
      ),
    );
    setup();
    await userEvent.click(await screen.findByRole("button", { name: t("draw.confirm") }));
    expect(await screen.findByRole("alert")).toHaveTextContent("The names are already drawn.");
    expect(onOpenChange).not.toHaveBeenCalledWith(false);
  });
});
