import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui/Toast";
import { ApiError } from "@/lib/api";
import type { GroupCreate } from "@/lib/types";
import { GroupForm } from "./GroupForm";

beforeAll(() => {
  // jsdom has no ResizeObserver; the Radix switch measures its button.
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

function setup(props: Partial<Parameters<typeof GroupForm>[0]> = {}) {
  const onSubmit = vi.fn<(v: GroupCreate) => Promise<void>>().mockResolvedValue(undefined);
  render(
    <ToastProvider>
      <GroupForm submitLabel="Create" onSubmit={onSubmit} {...props} />
    </ToastProvider>,
  );
  return { onSubmit, user: userEvent.setup() };
}

const submitButton = () => screen.getByRole("button", { name: "Create" });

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
    await user.type(screen.getByLabelText("Group name"), "A");
    await user.click(submitButton());
    expect(await screen.findByText(/between 2 and 60/)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("rejects a budget out of range", async () => {
    const { onSubmit, user } = setup({ initial: { name: "Cousins" } });
    const amount = screen.getByLabelText("Amount in euros");
    await user.clear(amount);
    await user.type(amount, "5000");
    await user.click(submitButton());
    expect(await screen.findByText(/between 1 and 1000/)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("sends a null budget when the field is empty, and the chosen theme", async () => {
    const { onSubmit, user } = setup();
    await user.type(screen.getByLabelText("Group name"), "Cousins");
    await user.click(screen.getByRole("radio", { name: "Pine" }));
    await user.click(submitButton());
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit).toHaveBeenCalledWith({
      name: "Cousins",
      budget_max: null,
      exchange_date: null,
      description: null,
      theme: "pine",
      budget_min: null,
      currency: "EUR",
    });
  });

  it("keeps slider and number field in sync and sends the amount and date", async () => {
    const { onSubmit, user } = setup({ initial: { name: "Cousins", budget_max: 20 } });
    fireEvent.change(screen.getByRole("slider"), { target: { value: "45" } });
    expect(screen.getByLabelText("Amount in euros")).toHaveValue(45);
    fireEvent.change(screen.getByLabelText("Exchange date"), { target: { value: "2026-12-24" } });
    await user.click(submitButton());
    await waitFor(() => expect(onSubmit).toHaveBeenCalled());
    expect(onSubmit.mock.calls[0][0]).toMatchObject({
      budget_max: 45,
      exchange_date: "2026-12-24",
    });
  });

  it("the no-budget switch clears and restores the amount", async () => {
    const { user } = setup({ initial: { name: "Cousins", budget_max: 30 } });
    await user.click(screen.getByRole("switch", { name: "No budget" }));
    expect(screen.getByLabelText("Amount in euros")).toHaveValue(null);
    await user.click(screen.getByRole("switch", { name: "No budget" }));
    expect(screen.getByLabelText("Amount in euros")).toHaveValue(30);
  });

  it("locks everything but name and message", () => {
    setup({ lockedFields: true, initial: { name: "Cousins", budget_max: 20 } });
    expect(screen.getByLabelText("Group name")).toBeEnabled();
    expect(screen.getByLabelText("Message to the group")).toBeEnabled();
    expect(screen.getByLabelText("Amount in euros")).toBeDisabled();
    expect(screen.getByLabelText("Exchange date")).toBeDisabled();
    expect(screen.getByRole("radio", { name: "Pine" })).toBeDisabled();
    expect(screen.getByRole("switch", { name: "No budget" })).toBeDisabled();
  });

  it("attaches server field errors to their field", async () => {
    const onSubmit = vi
      .fn()
      .mockRejectedValue(
        new ApiError(422, "VALIDATION_ERROR", "Invalid", [
          { field: "name", message: "That name is not allowed." },
        ]),
      );
    const { user } = setup({ initial: { name: "Cousins" }, onSubmit });
    await user.click(submitButton());
    expect(await screen.findByText("That name is not allowed.")).toBeInTheDocument();
  });

  it("shows a toast for other server errors", async () => {
    const onSubmit = vi.fn().mockRejectedValue(new ApiError(500, "BOOM", "The server tripped."));
    const { user } = setup({ initial: { name: "Cousins" }, onSubmit });
    await user.click(submitButton());
    expect(await screen.findByText("The server tripped.")).toBeInTheDocument();
  });
});
