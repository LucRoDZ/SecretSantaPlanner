import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Copy, Gift } from "lucide-react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { HeroPhoto } from "@/components/layout/HeroPhoto";
import { ChipGroup } from "./ChipGroup";
import { IconButton } from "./IconButton";
import { PageTitle } from "./PageTitle";
import { RowLink } from "./RowLink";
import { StepProgress } from "./StepProgress";
import { Tile } from "./Tile";

describe("IconButton", () => {
  it("is named by its label and clickable", async () => {
    const onClick = vi.fn();
    render(
      <IconButton label="Copy link" onClick={onClick}>
        <Copy aria-hidden />
      </IconButton>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Copy link" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe("PageTitle", () => {
  it("renders an h1 and an optional sub", () => {
    render(<PageTitle sub="More">Hello</PageTitle>);
    expect(screen.getByRole("heading", { level: 1, name: "Hello" })).toBeInTheDocument();
    expect(screen.getByText("More")).toBeInTheDocument();
  });
});

describe("Tile", () => {
  it("shows label and value, as a link with href", () => {
    render(<Tile label="Budget" value="€30" href="/x" />);
    expect(screen.getByRole("link")).toHaveAttribute("href", "/x");
    expect(screen.getByText("Budget")).toBeInTheDocument();
    expect(screen.getByText("€30")).toBeInTheDocument();
  });

  it("is a button with onClick and static otherwise", async () => {
    const onClick = vi.fn();
    const { rerender } = render(<Tile label="A" value="1" onClick={onClick} />);
    await userEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalled();
    rerender(<Tile label="A" value="1" />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("RowLink", () => {
  it("renders a link with href", () => {
    render(<RowLink icon={Gift} title="Wishlist" subtitle="Add ideas" href="/w" />);
    expect(screen.getByRole("link", { name: /Wishlist/ })).toHaveAttribute("href", "/w");
    expect(screen.getByText("Add ideas")).toBeInTheDocument();
  });

  it("renders a button without href", async () => {
    const onClick = vi.fn();
    render(<RowLink icon={Gift} title="Wishlist" onClick={onClick} tone="success" />);
    await userEvent.click(screen.getByRole("button", { name: /Wishlist/ }));
    expect(onClick).toHaveBeenCalled();
    expect(screen.queryByRole("link")).toBeNull();
  });
});

function Chips() {
  const [value, setValue] = useState("a");
  return (
    <ChipGroup
      label="Currency"
      value={value}
      onChange={setValue}
      options={[
        { value: "a", label: "Alpha" },
        { value: "b", label: "Beta" },
        { value: "c", label: "Gamma" },
      ]}
    />
  );
}

describe("ChipGroup", () => {
  it("chooses on click", async () => {
    render(<Chips />);
    await userEvent.click(screen.getByRole("radio", { name: "Beta" }));
    expect(screen.getByRole("radio", { name: "Beta" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Beta" })).toHaveClass("bg-ink", "text-on-ink");
  });

  it("moves with the arrow keys and wraps", async () => {
    render(<Chips />);
    screen.getByRole("radio", { name: "Alpha" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "Beta" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Beta" })).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(screen.getByRole("radio", { name: "Gamma" })).toBeChecked();
  });

  it("is a labelled radiogroup", () => {
    render(<Chips />);
    expect(screen.getByRole("radiogroup", { name: "Currency" })).toBeInTheDocument();
  });
});

describe("StepProgress", () => {
  it("labels the step and fills segments up to it", () => {
    const { container } = render(<StepProgress step={2} total={3} />);
    expect(screen.getByRole("img", { name: "Step 2 of 3" })).toBeInTheDocument();
    expect(container.querySelectorAll('[data-filled="true"]')).toHaveLength(2);
    expect(container.querySelectorAll('[data-filled="false"]')).toHaveLength(1);
  });
});

describe("HeroPhoto", () => {
  it("shows a decorative photo and its children", () => {
    const { container } = render(<HeroPhoto height="tall">chip</HeroPhoto>);
    const img = container.querySelector("img");
    expect(img).toHaveAttribute("src", "/images/hero.webp");
    expect(img).toHaveAttribute("alt", "");
    expect(screen.getByText("chip")).toBeInTheDocument();
    expect(container.firstElementChild).toHaveClass("h-[320px]");
  });

  it("is short by default", () => {
    const { container } = render(<HeroPhoto />);
    expect(container.firstElementChild).toHaveClass("h-[200px]");
  });
});
