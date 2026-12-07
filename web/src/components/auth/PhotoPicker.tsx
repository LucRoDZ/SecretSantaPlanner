"use client";

import { Camera } from "lucide-react";
import { useEffect, useId, useRef, useState, type ChangeEvent } from "react";
import { Button } from "@/components/ui/Button";
import { t } from "@/lib/i18n";
import { PhotoCropSheet } from "./PhotoCropSheet";

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];

export interface PhotoPickerProps {
  value: Blob | null;
  onChange: (blob: Blob | null) => void;
  /** Server-side error for the photo. */
  error?: string;
}

export function PhotoPicker({ value, onChange, error }: PhotoPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const errorId = useId();
  const [pendingSrc, setPendingSrc] = useState<string | null>(null);
  const [previewSrc, setPreviewSrc] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (!value) {
      setPreviewSrc(null);
      return;
    }
    const url = URL.createObjectURL(value);
    setPreviewSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [value]);

  useEffect(() => {
    return () => {
      if (pendingSrc) URL.revokeObjectURL(pendingSrc);
    };
  }, [pendingSrc]);

  function pick(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!ACCEPTED.includes(file.type) || file.size > MAX_PHOTO_BYTES) {
      setLocalError(t("register.photoInvalid"));
      return;
    }
    setLocalError(null);
    setPendingSrc(URL.createObjectURL(file));
  }

  const message = localError ?? error;

  return (
    <div className="flex flex-col items-center">
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED.join(",")}
        className="hidden"
        tabIndex={-1}
        aria-label={t("register.photoAdd")}
        onChange={pick}
      />
      {previewSrc ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewSrc}
            alt={t("register.photoPreviewAlt")}
            className="size-24 rounded-full object-cover"
          />
          <div className="mt-2 flex gap-2">
            <Button
              variant="secondary"
              onClick={() => inputRef.current?.click()}
              aria-describedby={message ? errorId : undefined}
            >
              {t("register.photoChange")}
            </Button>
            <Button variant="secondary" onClick={() => onChange(null)}>
              {t("register.photoRemove")}
            </Button>
          </div>
        </>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          aria-describedby={message ? errorId : undefined}
          className="flex size-24 flex-col items-center justify-center gap-1 rounded-full border border-dashed border-separator bg-surface text-caption text-text-2 focus-visible:outline-2 focus-visible:outline-accent"
        >
          <Camera aria-hidden className="size-6" />
          <span>{t("register.photoAdd")}</span>
        </button>
      )}
      <p className="mt-2 text-center text-caption text-text-2">{t("register.photoHint")}</p>
      {message ? (
        <p id={errorId} role="alert" className="mt-1 text-center text-caption text-danger">
          {message}
        </p>
      ) : null}
      <PhotoCropSheet
        imageSrc={pendingSrc}
        onCancel={() => setPendingSrc(null)}
        onError={() => {
          setPendingSrc(null);
          setLocalError(t("register.photoInvalid"));
        }}
        onConfirm={(blob) => {
          setPendingSrc(null);
          onChange(blob);
        }}
      />
    </div>
  );
}
