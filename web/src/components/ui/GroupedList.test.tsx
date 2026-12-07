import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { GroupedList, GroupedListRow } from "./GroupedList";

describe("GroupedList", () => {
  it("activates a row with the keyboard", async () => {
    const onClick = vi.fn();
    render(
      <GroupedList header="Account">
        <GroupedListRow label="Profile" detail="Ana" onClick={onClick} />
        <GroupedListRow label="Help" href="/help" />
      </GroupedList>,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: /Profile/ }));
    await userEvent.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("link", { name: /Help/ }).getAttribute("href")).toBe("/help");
    expect(screen.getByText("Account")).toBeTruthy();
  });
});
