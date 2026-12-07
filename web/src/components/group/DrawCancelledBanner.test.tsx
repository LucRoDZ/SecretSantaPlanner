import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { cancelBannerKey } from "@/lib/draw";
import { t } from "@/lib/i18n";
import { DrawCancelledBanner } from "./DrawCancelledBanner";

beforeEach(() => window.localStorage.clear());

describe("DrawCancelledBanner", () => {
  it("shows the message as a status", async () => {
    render(<DrawCancelledBanner groupId="g1" cancelledAt="2026-12-01T10:00:00Z" />);
    expect(await screen.findByRole("status")).toHaveTextContent(t("draw.cancelledBanner"));
  });

  it("closes, remembers it and does not come back", async () => {
    const at = "2026-12-01T10:00:00Z";
    const { unmount } = render(<DrawCancelledBanner groupId="g1" cancelledAt={at} />);
    await userEvent.click(await screen.findByRole("button", { name: t("draw.dismissBanner") }));
    expect(screen.queryByRole("status")).toBeNull();
    expect(window.localStorage.getItem(cancelBannerKey("g1", at))).not.toBeNull();
    unmount();
    render(<DrawCancelledBanner groupId="g1" cancelledAt={at} />);
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("comes back for another cancellation", async () => {
    window.localStorage.setItem(cancelBannerKey("g1", "2026-12-01T10:00:00Z"), "1");
    render(<DrawCancelledBanner groupId="g1" cancelledAt="2026-12-02T10:00:00Z" />);
    expect(await screen.findByRole("status")).toBeInTheDocument();
  });
});
