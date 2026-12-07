"use client";

import { Share2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { inviteUrl } from "@/lib/groups";
import { t } from "@/lib/i18n";

export interface InviteShareProps {
  code: string;
  groupName: string;
}

/** Web Share sheet when the browser has one, else the link goes to the clipboard. */
export function InviteShare({ code, groupName }: InviteShareProps) {
  const { toast } = useToast();

  async function share() {
    const url = inviteUrl(code);
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: t("group.shareTitle", { name: groupName }), url });
      } catch {
        // The user closed the share sheet: nothing to report.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast({ title: t("group.linkCopied") });
    } catch {
      toast({ title: url, tone: "error" });
    }
  }

  return (
    <Button onClick={share}>
      <Share2 aria-hidden className="size-5" />
      {t("group.invite")}
    </Button>
  );
}
