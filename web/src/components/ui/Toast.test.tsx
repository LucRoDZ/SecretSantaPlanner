import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ToastProvider, useToast } from "./Toast";

function Trigger() {
  const { toast } = useToast();
  return <button onClick={() => toast({ title: "Saved", description: "All good" })}>fire</button>;
}

describe("Toast", () => {
  it("announces the toast with role status and can be dismissed", async () => {
    render(
      <ToastProvider>
        <Trigger />
      </ToastProvider>,
    );
    await userEvent.click(screen.getByText("fire"));
    await waitFor(() => {
      const statuses = screen.getAllByRole("status");
      expect(statuses.some((s) => s.textContent?.includes("Saved"))).toBe(true);
    });
    expect(screen.getByRole("button", { name: "Dismiss" })).toBeTruthy();
  });
});
