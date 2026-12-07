"use client";

import QRCode from "qrcode";
import { useMemo } from "react";

export interface QrCodeProps {
  value: string;
  /** Accessible name of the image. */
  label: string;
  className?: string;
}

/** Client-side QR code drawn as one SVG path (no markup injection, no network call). */
export function QrCode({ value, label, className }: QrCodeProps) {
  const { size, path } = useMemo(() => {
    const { modules } = QRCode.create(value, { errorCorrectionLevel: "M" });
    const parts: string[] = [];
    for (let y = 0; y < modules.size; y++) {
      for (let x = 0; x < modules.size; x++) {
        if (modules.get(y, x)) parts.push(`M${x + 1} ${y + 1}h1v1h-1z`);
      }
    }
    return { size: modules.size, path: parts.join("") };
  }, [value]);

  // A 1-module quiet zone around the code keeps it scannable on any background.
  const view = size + 2;
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${view} ${view}`}
      shapeRendering="crispEdges"
      className={className}
    >
      <rect width={view} height={view} fill="#ffffff" />
      <path d={path} fill="#111214" />
    </svg>
  );
}
