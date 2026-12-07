"use client";

import { Camera } from "lucide-react";
import { useRef, useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { buttonClasses } from "@/components/ui/buttonClasses";
import { useToast } from "@/components/ui/Toast";
import { ApiError, api } from "@/lib/api";
import { t } from "@/lib/i18n";
import { useSetMe } from "@/lib/session";
import type { User } from "@/lib/types";

const MAX_BYTES = 5 * 1024 * 1024;

export function ProfilePhoto({ user }: { user: User }) {
  const input = useRef<HTMLInputElement>(null);
  const setMe = useSetMe();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    if (file.size > MAX_BYTES) {
      setError(t("settings.photoTooLarge"));
      return;
    }
    const formData = new FormData();
    formData.append("avatar", file);
    setBusy(true);
    try {
      const updated = await api<User>("/api/me/avatar", { method: "PUT", formData });
      setMe(updated);
      toast({ title: t("settings.photoSaved"), tone: "success" });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : t("errors.generic"));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <section
      aria-label={t("settings.photoSection")}
      className="flex flex-col items-center gap-3 py-4"
    >
      <Avatar name={user.pseudo} src={user.avatar_url} size="L" />
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        aria-label={t("settings.changePhoto")}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => void onFile(e.target.files?.[0])}
      />
      <button
        type="button"
        disabled={busy}
        aria-busy={busy || undefined}
        onClick={() => input.current?.click()}
        className={buttonClasses("secondary", "w-auto")}
      >
        <Camera aria-hidden className="size-5" />
        {busy ? t("ui.loading") : t("settings.changePhoto")}
      </button>
      {error ? (
        <p role="alert" className="text-secondary text-danger">
          {error}
        </p>
      ) : null}
    </section>
  );
}
