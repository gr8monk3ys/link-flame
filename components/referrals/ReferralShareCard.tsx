"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ReferralShareCardProps {
  referralCode: string;
  referralLink: string;
}

/** The code and the link, each with a copy button. It promises no discount: checkout gives none. */
export function ReferralShareCard({ referralCode, referralLink }: ReferralShareCardProps) {
  const [copied, setCopied] = useState<"code" | "link" | null>(null);

  async function copyToClipboard(text: string, type: "code" | "link") {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(type);
      toast.success(`${type === "code" ? "Code" : "Link"} copied`);
      setTimeout(() => setCopied(null), 2000);
    } catch (err) {
      toast.error("Couldn’t copy to the clipboard. Select the text and copy it manually.");
    }
  }

  function shareViaEmail() {
    const subject = encodeURIComponent("Link Flame");
    const body = encodeURIComponent(
      `Link Flame sells short PDF guides for throwing less away at home, and checks other brands' reusables.\n\n${referralLink}`
    );
    window.open(`mailto:?subject=${subject}&body=${body}`, "_blank");
  }

  return (
    <div className="space-y-5 rounded-md border-2 border-foreground p-5 sm:p-7">
      <div>
        <Label htmlFor="referral-share-code">Code</Label>
        <div className="mt-2 flex gap-3">
          <Input
            id="referral-share-code"
            name="referralCode"
            autoComplete="off"
            spellCheck={false}
            translate="no"
            value={referralCode}
            readOnly
            className="font-mono text-lg font-bold"
          />
          <Button
            variant="outline"
            onClick={() => copyToClipboard(referralCode, "code")}
            aria-label={copied === "code" ? "Copied referral code" : "Copy referral code"}
          >
            {copied === "code" ? "Copied" : "Copy"}
          </Button>
        </div>
      </div>
      <div>
        <Label htmlFor="referral-share-link">Link to the shop</Label>
        <div className="mt-2 flex gap-3">
          <Input
            id="referral-share-link"
            name="referralLink"
            autoComplete="off"
            translate="no"
            value={referralLink}
            readOnly
            className="font-mono text-base"
          />
          <Button
            variant="outline"
            onClick={() => copyToClipboard(referralLink, "link")}
            aria-label={copied === "link" ? "Copied referral link" : "Copy referral link"}
          >
            {copied === "link" ? "Copied" : "Copy"}
          </Button>
        </div>
      </div>
      <Button onClick={shareViaEmail}>Email the link</Button>
    </div>
  );
}
