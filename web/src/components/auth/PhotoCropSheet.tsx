"use client";

import { useState } from "react";
import Cropper from "react-easy-crop";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { cropToBlob, type PixelArea } from "@/lib/crop";
import { t } from "@/lib/i18n";

export interface PhotoCropSheetProps {
  /** Object URL of the chosen file; the sheet is open while it is set. */
  imageSrc: string | null;
  onCancel: () => void;
  onConfirm: (blob: Blob) => void;
  onError: () => void;
}

export function PhotoCropSheet({ imageSrc, onCancel, onConfirm, onError }: PhotoCropSheetProps) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<PixelArea | null>(null);
  const [busy, setBusy] = useState(false);

  async function confirm() {
    if (!imageSrc || !area || busy) return;
    setBusy(true);
    try {
      onConfirm(await cropToBlob(imageSrc, area));
    } catch {
      onError();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Sheet
      open={imageSrc !== null}
      onOpenChange={(open) => {
        if (!open) onCancel();
      }}
      title={t("register.cropTitle")}
      description={t("register.cropDescription")}
    >
      {imageSrc ? (
        <>
          <div className="relative h-72 w-full overflow-hidden rounded-card bg-surface-2">
            <Cropper
              image={imageSrc}
              crop={crop}
              zoom={zoom}
              aspect={1}
              cropShape="round"
              showGrid={false}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={(_, pixels) => setArea(pixels)}
            />
          </div>
          <label className="mt-4 flex items-center gap-3 text-secondary text-text-2">
            <span>{t("register.cropZoom")}</span>
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="h-11 flex-1 accent-accent"
            />
          </label>
          <Button className="mt-4 w-full" loading={busy} onClick={confirm}>
            {t("register.cropConfirm")}
          </Button>
        </>
      ) : null}
    </Sheet>
  );
}
