import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n";
import { ErrorScreen } from "./ErrorScreen";
import { UnexpectedError } from "./UnexpectedError";

describe("error screens", () => {
  it("shows the title, the body and the action", () => {
    render(<ErrorScreen title="Lost" body="Nothing here." action={<button>Back</button>} />);
    expect(screen.getByRole("heading", { name: "Lost" })).toBeInTheDocument();
    expect(screen.getByText("Nothing here.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Back" })).toBeInTheDocument();
  });

  it("calls reset on retry", async () => {
    const reset = vi.fn();
    render(<UnexpectedError reset={reset} />);
    await userEvent.click(screen.getByRole("button", { name: t("errorPages.retry") }));
    expect(reset).toHaveBeenCalledOnce();
  });
});
