"use client";

import { Copy, Share2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { inviteUrl } from "@/lib/groups";
import { t } from "@/lib/i18n";

export interface InviteShareProps {
  code: string;
  groupName: string;
}

/** F11: "Invite" opens the Web Share sheet when the browser has one, else copies the link.
 * With Web Share, a second "Copy link" button keeps copying possible. */
export function InviteShare({ code, groupName }: InviteShareProps) {
  const { toast } = useToast();
  // Detected after mount: the server render has no navigator.
  const [canShare, setCanShare] = useState(false);
  useEffect(() => setCanShare(typeof navigator.share === "function"), []);

  async function copy() {
    const url = inviteUrl(code);
    try {
      await navigator.clipboard.writeText(url);
      toast({ title: t("group.linkCopied") });
    } catch {
      toast({ title: url, tone: "error" });
    }
  }

  async function share() {
    const url = inviteUrl(code);
    if (canShare) {
      try {
        await navigator.share({ title: t("group.shareTitle", { name: groupName }), url });
      } catch {
        // The user closed the share sheet: nothing to report.
      }
      return;
    }
    await copy();
  }

  return (
    <div className="flex flex-col gap-2">
      <Button onClick={share}>
        <Share2 aria-hidden className="size-5" />
        {t("group.invite")}
      </Button>
      {canShare ? (
        <Button variant="secondary" onClick={copy}>
          <Copy aria-hidden className="size-5" />
          {t("group.copyLink")}
        </Button>
      ) : null}
    </div>
  );
}
