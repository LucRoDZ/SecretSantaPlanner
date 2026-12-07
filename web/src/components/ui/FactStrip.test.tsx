import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FactStrip } from "./FactStrip";

describe("FactStrip", () => {
  it("renders each fact as a term and its value", () => {
    render(<FactStrip facts={[{ label: "Exchange", value: "Dec 24" }, { label: "Budget", value: "€30 max" }]} />);
    expect(screen.getByText("Exchange").tagName).toBe("DT");
    expect(screen.getByText("€30 max").tagName).toBe("DD");
  });
});
