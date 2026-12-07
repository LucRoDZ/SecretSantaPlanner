import { afterEach, describe, expect, it, vi } from "vitest";
import { cropToBlob } from "./crop";

describe("cropToBlob", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("draws a square no bigger than 1024 px and returns the blob", async () => {
    const drawImage = vi.fn();
    const blob = new Blob(["x"], { type: "image/jpeg" });
    const canvas = {
      width: 0,
      height: 0,
      getContext: () => ({ drawImage }),
      toBlob: (cb: (b: Blob | null) => void) => cb(blob),
    };
    const realCreate = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation((tag: string) =>
      tag === "canvas" ? (canvas as unknown as HTMLElement) : realCreate(tag),
    );
    vi.stubGlobal(
      "Image",
      class {
        onload: () => void = () => {};
        set src(_: string) {
          queueMicrotask(() => this.onload());
        }
      },
    );
    const result = await cropToBlob("blob:x", { x: 10, y: 20, width: 3000, height: 3000 });
    expect(result).toBe(blob);
    expect(canvas.width).toBe(1024);
    expect(drawImage).toHaveBeenCalledWith(
      expect.anything(),
      10,
      20,
      3000,
      3000,
      0,
      0,
      1024,
      1024,
    );
  });
});
