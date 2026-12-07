import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui/Toast";
import { inviteUrl } from "@/lib/groups";
import { t } from "@/lib/i18n";
import { InviteReady, type InviteReadyProps } from "./InviteReady";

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

afterEach(() => {
  Reflect.deleteProperty(navigator, "share");
  Reflect.deleteProperty(navigator, "clipboard");
  vi.restoreAllMocks();
});

const member = { is_deleted: false } as InviteReadyProps["group"]["members"][number];
const group: InviteReadyProps["group"] = {
  id: "g1",
  name: "Family",
  invite_code: "abc123",
  exchange_date: "2026-12-25",
  budget_min: 10,
  budget_max: 30,
  currency: "EUR",
  members: [member, member],
};

function setup() {
  render(
    <ToastProvider>
      <InviteReady group={group} />
    </ToastProvider>,
  );
}

describe("InviteReady", () => {
  it("shows the title, the date, the budget and the number of members", () => {
    setup();
    expect(screen.getByRole("heading", { level: 1, name: t("invite.title") })).toBeInTheDocument();
    expect(screen.getByText("Fri, Dec 25")).toBeInTheDocument();
    expect(screen.getByText("€10–€30")).toBeInTheDocument();
    expect(screen.getByText(t("invite.joinedTile")).nextSibling).toHaveTextContent("2");
    expect(screen.getByRole("link", { name: t("invite.seeGroup") })).toHaveAttribute("href", "/groups/g1");
  });

  it("opens the share sheet with the link", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "share", { value: share, configurable: true });
    setup();
    await userEvent.click(screen.getByRole("button", { name: t("invite.share") }));
    expect(share).toHaveBeenCalledWith({
      title: t("invite.shareTitle", { name: "Family" }),
      url: inviteUrl("abc123"),
    });
  });

  it("copies the link without Web Share, and with the copy button", async () => {
    const user = userEvent.setup();
    setup();
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    await user.click(screen.getByRole("button", { name: t("invite.share") }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(inviteUrl("abc123")));
    expect(await screen.findByText(t("invite.copied"))).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: t("invite.copy") }));
    expect(writeText).toHaveBeenCalledTimes(2);
  });

  it("opens the QR code sheet", async () => {
    setup();
    await userEvent.click(screen.getByRole("button", { name: new RegExp(t("invite.qrTitle")) }));
    expect(await screen.findByRole("dialog", { name: t("invite.qrSheetTitle") })).toBeInTheDocument();
    const qr = screen.getByRole("img", { name: t("invite.qrAlt") });
    expect(qr.querySelector("path")?.getAttribute("d")?.length).toBeGreaterThan(100);
  });
});
