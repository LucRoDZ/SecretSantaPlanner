import { render, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GiftOpening } from "./GiftOpening";

const reduced = vi.hoisted(() => ({ value: false }));
const confetti = vi.hoisted(() => vi.fn());
vi.mock("framer-motion", async (importOriginal) => ({
  ...(await importOriginal<typeof import("framer-motion")>()),
  useReducedMotion: () => reduced.value,
}));
vi.mock("canvas-confetti", () => ({ default: confetti }));

beforeEach(() => {
  reduced.value = false;
  confetti.mockClear();
});

describe("GiftOpening", () => {
  it("fires confetti, then calls onDone", async () => {
    const onDone = vi.fn();
    render(<GiftOpening onDone={onDone} />);
    await waitFor(() => expect(confetti).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(onDone).toHaveBeenCalledTimes(1), { timeout: 2500 });
  });

  it("skips confetti with reduced motion", async () => {
    reduced.value = true;
    const onDone = vi.fn();
    render(<GiftOpening onDone={onDone} />);
    await waitFor(() => expect(onDone).toHaveBeenCalledTimes(1), { timeout: 1500 });
    expect(confetti).not.toHaveBeenCalled();
  });
});
