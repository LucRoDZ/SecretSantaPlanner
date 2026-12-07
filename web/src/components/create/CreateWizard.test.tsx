import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui/Toast";
import { ApiError } from "@/lib/api";
import { t, type MessageKey } from "@/lib/i18n";
import type { GroupCreate } from "@/lib/types";
import { CreateWizard } from "./CreateWizard";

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

function setup(onSubmit = vi.fn<(v: GroupCreate) => Promise<void>>().mockResolvedValue(undefined)) {
  render(
    <ToastProvider>
      <CreateWizard onSubmit={onSubmit} />
    </ToastProvider>,
  );
  return { onSubmit, user: userEvent.setup() };
}

async function toBudget(user: ReturnType<typeof userEvent.setup>, name = "Cousins") {
  await user.type(screen.getByLabelText(t("groupForm.nameLabel")), name);
  await user.click(screen.getByRole("button", { name: t("create.continue") }));
}

const create = () => screen.getByRole("button", { name: t("groups.newSubmit") });
const mode = (key: MessageKey) => screen.getByRole("radio", { name: t(key) });

describe("CreateWizard", () => {
  it("refuses a name that is too short and stays on step 1", async () => {
    const { user } = setup();
    await user.type(screen.getByLabelText(t("groupForm.nameLabel")), "A");
    await user.click(screen.getByRole("button", { name: t("create.continue") }));
    expect(screen.getByText(t("groupForm.nameInvalid"))).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: t("create.title") })).toBeInTheDocument();
  });

  it("goes to the budget step and back with the chevron, keeping the name", async () => {
    const { user } = setup();
    await toBudget(user);
    expect(screen.getByRole("heading", { name: /A budget/ })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: t("ui.stepOf", { step: 2, total: 3 }) })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: t("ui.back") }));
    expect(screen.getByLabelText(t("groupForm.nameLabel"))).toHaveValue("Cousins");
  });

  it("sends no budget by default", async () => {
    const { user, onSubmit } = setup();
    await toBudget(user);
    await user.click(create());
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0][0]).toMatchObject({
      name: "Cousins",
      budget_min: null,
      budget_max: null,
      currency: "EUR",
      exchange_date: null,
      description: null,
    });
  });

  it("sends a max with the quick amount and the stepper", async () => {
    const { user, onSubmit } = setup();
    await toBudget(user);
    await user.click(mode("groupForm.budgetMax"));
    await user.click(screen.getByRole("button", { name: "50" }));
    await user.click(screen.getByRole("button", { name: t("groupForm.increase", { label: t("groupForm.maxLabel") }) }));
    await user.click(create());
    await waitFor(() => expect(onSubmit).toHaveBeenCalled());
    expect(onSubmit.mock.calls[0][0]).toMatchObject({ budget_min: null, budget_max: 55 });
  });

  it("sends a min", async () => {
    const { user, onSubmit } = setup();
    await toBudget(user);
    await user.click(mode("groupForm.budgetMin"));
    await user.click(screen.getByRole("button", { name: "10" }));
    await user.click(create());
    await waitFor(() => expect(onSubmit).toHaveBeenCalled());
    expect(onSubmit.mock.calls[0][0]).toMatchObject({ budget_min: 10, budget_max: null });
  });

  it("sends both a min and a max", async () => {
    const { user, onSubmit } = setup();
    await toBudget(user);
    await user.click(mode("groupForm.budgetBoth"));
    await user.click(screen.getByRole("button", { name: t("groupForm.decrease", { label: t("groupForm.maxLabel") }) }));
    await user.click(create());
    await waitFor(() => expect(onSubmit).toHaveBeenCalled());
    expect(onSubmit.mock.calls[0][0]).toMatchObject({ budget_min: 10, budget_max: 25 });
  });

  it("changes the currency and scales the quick amounts for the yen", async () => {
    const { user, onSubmit } = setup();
    await toBudget(user);
    await user.click(mode("groupForm.budgetMax"));
    await user.click(screen.getByRole("button", { name: t("groupForm.currencyChip", { currency: "EUR" }) }));
    const dialog = await screen.findByRole("dialog", { name: t("groupForm.currencyTitle") });
    await user.click(within(dialog).getByRole("button", { name: /Japanese Yen/ }));
    await user.click(await screen.findByRole("button", { name: "3000" }));
    await user.click(create());
    await waitFor(() => expect(onSubmit).toHaveBeenCalled());
    expect(onSubmit.mock.calls[0][0]).toMatchObject({ budget_max: 3000, currency: "JPY" });
  });

  it("shows a budget_min error on the budget step", async () => {
    const onSubmit = vi.fn<(v: GroupCreate) => Promise<void>>().mockRejectedValue(
      new ApiError(422, "VALIDATION_ERROR", "Check the form.", [
        { field: "budget_min", message: "The minimum cannot be above the maximum." },
      ]),
    );
    const { user } = setup(onSubmit);
    await toBudget(user);
    await user.click(mode("groupForm.budgetBoth"));
    await user.click(create());
    expect(await screen.findByText("The minimum cannot be above the maximum.")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /A budget/ })).toBeInTheDocument();
  });

  it("sends a name error back to step 1", async () => {
    const onSubmit = vi.fn<(v: GroupCreate) => Promise<void>>().mockRejectedValue(
      new ApiError(422, "VALIDATION_ERROR", "Check the form.", [
        { field: "name", message: "That name is not allowed." },
      ]),
    );
    const { user } = setup(onSubmit);
    await toBudget(user);
    await user.click(create());
    expect(await screen.findByText("That name is not allowed.")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: t("create.title") })).toBeInTheDocument();
  });
});
