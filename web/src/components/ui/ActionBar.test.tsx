import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ActionBar } from "./ActionBar";

describe("ActionBar", () => {
  it("renders its actions", () => {
    render(
      <ActionBar>
        <button>One</button>
        <button>Two</button>
      </ActionBar>,
    );
    expect(screen.getAllByRole("button")).toHaveLength(2);
  });
});
