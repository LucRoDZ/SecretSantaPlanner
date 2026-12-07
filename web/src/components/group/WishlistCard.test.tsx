import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n";
import { WishlistCard } from "./WishlistCard";

const fetchMock = vi.fn();
const reply = (status: number, body?: unknown) =>
  Promise.resolve(new Response(body === undefined ? null : JSON.stringify(body), { status }));

function setup(wishlist: string | null) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <WishlistCard groupId="g1" wishlist={wishlist} />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

describe("WishlistCard", () => {
  it("shows the ideas, or an empty state", () => {
    setup(null);
    expect(screen.getByText(t("waitingRoom.wishlistEmpty"))).toBeInTheDocument();
  });

  it("edits in place and saves", async () => {
    fetchMock.mockReturnValue(reply(200, {}));
    setup("Books");
    await userEvent.click(screen.getByRole("button", { name: t("waitingRoom.wishlistEdit") }));
    const field = screen.getByLabelText(t("waitingRoom.wishlistLabel"));
    expect(field).toHaveValue("Books");
    expect(screen.getByText("5/1000")).toBeInTheDocument();
    await userEvent.type(field, " and tea");
    await userEvent.click(screen.getByRole("button", { name: t("waitingRoom.wishlistSave") }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/groups/g1/me");
    expect(init.method).toBe("PATCH");
    expect(JSON.parse(init.body)).toEqual({ wishlist: "Books and tea" });
    await waitFor(() =>
      expect(screen.queryByLabelText(t("waitingRoom.wishlistLabel"))).not.toBeInTheDocument(),
    );
  });

  it("cancels without calling the API", async () => {
    setup("Books");
    await userEvent.click(screen.getByRole("button", { name: t("waitingRoom.wishlistEdit") }));
    await userEvent.click(screen.getByRole("button", { name: t("ui.cancel") }));
    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByText("Books")).toBeInTheDocument();
  });

  it("shows the API error and stays in edit mode", async () => {
    fetchMock.mockReturnValue(reply(500, { error: { code: "BOOM", message: "Our fault. Try again." } }));
    setup("Books");
    await userEvent.click(screen.getByRole("button", { name: t("waitingRoom.wishlistEdit") }));
    await userEvent.click(screen.getByRole("button", { name: t("waitingRoom.wishlistSave") }));
    expect(await screen.findByText("Our fault. Try again.")).toBeInTheDocument();
    expect(screen.getByLabelText(t("waitingRoom.wishlistLabel"))).toBeInTheDocument();
  });
});
