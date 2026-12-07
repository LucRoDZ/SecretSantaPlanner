export type PixelArea = { x: number; y: number; width: number; height: number };

export const MAX_AVATAR_SIDE = 1024;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("image load failed"));
    image.src = src;
  });
}

/** Crops `src` to the square `area` and returns a JPEG blob of at most 1024 px a side. */
export async function cropToBlob(src: string, area: PixelArea): Promise<Blob> {
  const image = await loadImage(src);
  const side = Math.max(
    1,
    Math.min(MAX_AVATAR_SIDE, Math.round(Math.min(area.width, area.height))),
  );
  const canvas = document.createElement("canvas");
  canvas.width = side;
  canvas.height = side;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("canvas unavailable");
  context.drawImage(image, area.x, area.y, area.width, area.height, 0, 0, side, side);
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("crop failed"))),
      "image/jpeg",
      0.9,
    );
  });
}
