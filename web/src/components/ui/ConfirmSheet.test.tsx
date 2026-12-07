import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n";
import { ConfirmSheet } from "./ConfirmSheet";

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

function setup(
  onConfirm: () => void | Promise<void>,
  confirmText?: string,
  onOpenChange: (open: boolean) => void = () => {},
) {
  render(
    <ConfirmSheet
      open
      onOpenChange={onOpenChange}
      title="Delete group"
      consequence="This cannot be undone."
      confirmLabel="Delete"
      onConfirm={onConfirm}
      tone="danger"
      confirmText={confirmText}
    />,
  );
}

describe("ConfirmSheet", () => {
  it("keeps the button disabled until the typed text matches", async () => {
    setup(() => {}, "Family");
    const button = await screen.findByRole("button", { name: "Delete" });
    expect((button as HTMLButtonElement).disabled).toBe(true);
    await userEvent.type(screen.getByLabelText("Type Family to confirm"), "Famil");
    expect((button as HTMLButtonElement).disabled).toBe(true);
    await userEvent.type(screen.getByLabelText("Type Family to confirm"), "y");
    expect((button as HTMLButtonElement).disabled).toBe(false);
  });

  it("shows loading during the promise and calls onConfirm once on double click", async () => {
    let resolve!: () => void;
    const onConfirm = vi.fn(() => new Promise<void>((r) => (resolve = r)));
    setup(onConfirm);
    const button = await screen.findByRole("button", { name: "Delete" });
    await userEvent.dblClick(button);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.getAllByRole("button").some((b) => b.getAttribute("aria-busy") === "true")).toBe(
      true,
    );
    resolve();
    await waitFor(() =>
      expect(screen.getAllByRole("button").some((b) => b.getAttribute("aria-busy") === "true")).toBe(
        false,
      ),
    );
  });

  it("shows the error when onConfirm rejects", async () => {
    setup(() => Promise.reject(new Error("Nope, try again")));
    await userEvent.click(await screen.findByRole("button", { name: "Delete" }));
    expect((await screen.findByRole("alert")).textContent).toBe("Nope, try again");
  });

  it("falls back to the generic message when onConfirm rejects with a non-Error", async () => {
    setup(() => Promise.reject("plain string"));
    await userEvent.click(await screen.findByRole("button", { name: "Delete" }));
    expect((await screen.findByRole("alert")).textContent).toBe(t("errors.generic"));
  });

  it("cannot be dismissed while the action runs", async () => {
    let resolve!: () => void;
    const onOpenChange = vi.fn();
    setup(() => new Promise<void>((r) => (resolve = r)), undefined, onOpenChange);
    await userEvent.click(await screen.findByRole("button", { name: "Delete" }));
    expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
    await userEvent.keyboard("{Escape}");
    expect(onOpenChange).not.toHaveBeenCalledWith(false);
    resolve();
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
  });
});
