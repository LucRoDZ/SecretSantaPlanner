import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui/Toast";
import { ApiError } from "@/lib/api";
import { t } from "@/lib/i18n";
import type { GroupCreate } from "@/lib/types";
import { GroupForm } from "./GroupForm";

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

function setup(props: Partial<Parameters<typeof GroupForm>[0]> = {}) {
  const onSubmit = vi.fn<(v: GroupCreate) => Promise<void>>().mockResolvedValue(undefined);
  render(
    <ToastProvider>
      <GroupForm submitLabel="Save" onSubmit={onSubmit} {...props} />
    </ToastProvider>,
  );
  return { onSubmit, user: userEvent.setup() };
}

const submitButton = () => screen.getByRole("button", { name: "Save" });
const nameField = () => screen.getByLabelText(t("groupForm.nameLabel"));

describe("GroupForm", () => {
  it("can be sent again after a successful save (settings page stays open)", async () => {
    const { onSubmit, user } = setup({ initial: { name: "Cousins" } });
    await user.click(submitButton());
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(submitButton()).toBeEnabled());
    await user.click(submitButton());
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(2));
  });

  it("rejects a name that is too short", async () => {
    const { onSubmit, user } = setup();
    await user.type(nameField(), "A");
    await user.click(submitButton());
    expect(await screen.findByText(/between 2 and 60/)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("sends no budget and the default currency for a bare group", async () => {
    const { onSubmit, user } = setup();
    await user.type(nameField(), "Cousins");
    await user.click(submitButton());
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit).toHaveBeenCalledWith({
      name: "Cousins",
      exchange_date: null,
      description: null,
      theme: "red",
      budget_min: null,
      budget_max: null,
      currency: "EUR",
    });
  });

  it("shows the stored budget and sends the edited one with the date", async () => {
    const { onSubmit, user } = setup({
      initial: { name: "Cousins", budget_min: 10, budget_max: 30, currency: "USD" },
    });
    expect(screen.getByRole("radio", { name: t("groupForm.budgetBoth") })).toBeChecked();
    await user.click(
      screen.getByRole("button", { name: t("groupForm.increase", { label: t("groupForm.maxLabel") }) }),
    );
    fireEvent.change(screen.getByLabelText(t("groupForm.dateLabel")), { target: { value: "2026-12-24" } });
    await user.click(submitButton());
    await waitFor(() => expect(onSubmit).toHaveBeenCalled());
    expect(onSubmit.mock.calls[0][0]).toMatchObject({
      budget_min: 10,
      budget_max: 35,
      currency: "USD",
      exchange_date: "2026-12-24",
    });
  });

  it("locks everything but name and message", () => {
    setup({ lockedFields: true, initial: { name: "Cousins", budget_max: 20 } });
    expect(nameField()).toBeEnabled();
    expect(screen.getByLabelText(t("groupForm.descriptionLabel"))).toBeEnabled();
    expect(screen.getByLabelText(t("groupForm.dateLabel"))).toBeDisabled();
    expect(screen.getByRole("radio", { name: t("groupForm.budgetMax") })).toBeDisabled();
    expect(screen.getByText(t("groupForm.lockedHint"))).toBeInTheDocument();
  });

  it("attaches server field errors to their field", async () => {
    const onSubmit = vi
      .fn()
      .mockRejectedValue(
        new ApiError(422, "VALIDATION_ERROR", "Invalid", [
          { field: "budget_min", message: "The minimum cannot be above the maximum." },
        ]),
      );
    const { user } = setup({ initial: { name: "Cousins", budget_min: 50, budget_max: 20 }, onSubmit });
    await user.click(submitButton());
    expect(await screen.findByText("The minimum cannot be above the maximum.")).toBeInTheDocument();
  });

  it("shows a toast for other server errors", async () => {
    const onSubmit = vi.fn().mockRejectedValue(new ApiError(500, "BOOM", "The server tripped."));
    const { user } = setup({ initial: { name: "Cousins" }, onSubmit });
    await user.click(submitButton());
    expect(await screen.findByText("The server tripped.")).toBeInTheDocument();
  });
});
