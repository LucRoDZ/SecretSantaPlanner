import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n";
import { WishlistCard } from "./WishlistCard";

const fetchMock = vi.fn();
const reply = (status: number, body?: unknown) =>
  Promise.resolve(new Response(body === undefined ? null : JSON.stringify(body), { status }));

function Harness({ wishlist, onOpenChange }: { wishlist: string | null; onOpenChange: (o: boolean) => void }) {
  const [open, setOpen] = useState(true);
  return (
    <WishlistCard
      groupId="g1"
      wishlist={wishlist}
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        onOpenChange(o);
      }}
    />
  );
}

function setup(wishlist: string | null, onOpenChange: (o: boolean) => void = () => {}) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <Harness wishlist={wishlist} onOpenChange={onOpenChange} />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

describe("WishlistCard", () => {
  it("opens with the current ideas in a dialog", () => {
    setup("Books");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByLabelText(t("waitingRoom.wishlistFieldLabel"))).toHaveValue("Books");
  });

  it("saves and closes", async () => {
    fetchMock.mockReturnValue(reply(200, {}));
    setup("Books");
    const field = screen.getByLabelText(t("waitingRoom.wishlistFieldLabel"));
    expect(field).toHaveValue("Books");
    expect(screen.getByText("5/1000")).toBeInTheDocument();
    await userEvent.type(field, " and tea");
    await userEvent.click(screen.getByRole("button", { name: t("waitingRoom.wishlistSave") }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/groups/g1/me");
    expect(init.method).toBe("PATCH");
    expect(JSON.parse(init.body)).toEqual({ wishlist: "Books and tea" });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("cancels without calling the API", async () => {
    const onOpenChange = vi.fn();
    setup("Books", onOpenChange);
    await userEvent.click(screen.getByRole("button", { name: t("ui.cancel") }));
    expect(fetchMock).not.toHaveBeenCalled();
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("shows the API error and stays open", async () => {
    fetchMock.mockReturnValue(reply(500, { error: { code: "BOOM", message: "Our fault. Try again." } }));
    setup("Books");
    await userEvent.click(screen.getByRole("button", { name: t("waitingRoom.wishlistSave") }));
    expect(await screen.findByText("Our fault. Try again.")).toBeInTheDocument();
    expect(screen.getByLabelText(t("waitingRoom.wishlistFieldLabel"))).toBeInTheDocument();
  });
});
