import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui/Toast";
import { inviteUrl } from "@/lib/groups";
import { t } from "@/lib/i18n";
import { InviteShare } from "./InviteShare";

function setup() {
  render(
    <ToastProvider>
      <InviteShare code="abc123" groupName="Family" />
    </ToastProvider>,
  );
}

afterEach(() => {
  Reflect.deleteProperty(navigator, "share");
  Reflect.deleteProperty(navigator, "clipboard");
  vi.restoreAllMocks();
});

describe("InviteShare", () => {
  it("opens the share sheet when the browser has one", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "share", { value: share, configurable: true });
    setup();
    await userEvent.click(screen.getByRole("button", { name: t("group.invite") }));
    expect(share).toHaveBeenCalledWith({
      title: t("group.shareTitle", { name: "Family" }),
      url: inviteUrl("abc123"),
    });
  });

  it("copies the link and says so when there is no share sheet", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    setup();
    fireEvent.click(screen.getByRole("button", { name: t("group.invite") }));
    expect(writeText).toHaveBeenCalledWith(inviteUrl("abc123"));
    await waitFor(() => expect(screen.getByText(t("group.linkCopied"))).toBeInTheDocument());
  });

  it("keeps a copy button next to the share sheet (F11)", async () => {
    Object.defineProperty(navigator, "share", { value: vi.fn(), configurable: true });
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    setup();
    await userEvent.click(await screen.findByRole("button", { name: t("group.copyLink") }));
    expect(writeText).toHaveBeenCalledWith(inviteUrl("abc123"));
  });
});
