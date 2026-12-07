import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AppShell } from "./AppShell";

describe("AppShell", () => {
  it("sets data-theme on its root", () => {
    render(
      <AppShell theme="pine">
        <p>content</p>
      </AppShell>,
    );
    expect(screen.getByText("content").closest("[data-theme]")?.getAttribute("data-theme")).toBe(
      "pine",
    );
  });
});
