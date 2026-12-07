import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n";
import { GiftScene } from "./GiftScene";

const reduced = vi.hoisted(() => ({ value: false }));
vi.mock("framer-motion", async (importOriginal) => ({
  ...(await importOriginal<typeof import("framer-motion")>()),
  useReducedMotion: () => reduced.value,
}));

beforeEach(() => {
  reduced.value = false;
});

describe("GiftScene", () => {
  it("renders the title, snow and a gift button named after the tap hint", () => {
    render(<GiftScene theme="pine" onOpen={vi.fn()} />);
    expect(screen.getByRole("heading", { name: t("reveal.title") })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: t("reveal.tapToOpen") })).toBeInTheDocument();
    expect(screen.getByTestId("snow")).toHaveAttribute("aria-hidden", "true");
  });

  it("drops the snow with reduced motion", () => {
    reduced.value = true;
    render(<GiftScene onOpen={vi.fn()} />);
    expect(screen.queryByTestId("snow")).not.toBeInTheDocument();
  });

  it("opens with Enter and Space", async () => {
    const onOpen = vi.fn();
    const user = userEvent.setup();
    render(<GiftScene onOpen={onOpen} />);
    await user.tab();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onOpen).toHaveBeenCalledTimes(2);
  });
});
