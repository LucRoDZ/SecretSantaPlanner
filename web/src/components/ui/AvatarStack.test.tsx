import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AvatarStack } from "./AvatarStack";

const people = Array.from({ length: 8 }, (_, i) => ({ name: `P${i}` }));

describe("AvatarStack", () => {
  it("caps at max and shows the remainder", () => {
    render(<AvatarStack people={people} />);
    expect(screen.getAllByRole("img", { name: /photo/ })).toHaveLength(5);
    expect(screen.getByRole("img", { name: "and 3 more" })).toHaveTextContent("+3");
  });

  it("shows no remainder when everyone fits", () => {
    render(<AvatarStack people={people.slice(0, 3)} />);
    expect(screen.queryByText(/\+/)).toBeNull();
  });
});
