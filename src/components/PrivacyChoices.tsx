"use client";

import type { MouseEvent } from "react";
import type { ConsentWindow } from "@/lib/advertising/google-consent";

export function PrivacyChoices() {
  if (process.env.NEXT_PUBLIC_ADSENSE_VERIFY !== "snippet" || process.env.NEXT_PUBLIC_GOOGLE_CMP_ENABLED !== "true") return null;
  function open(event: MouseEvent<HTMLAnchorElement>) {
    const cmp = (window as ConsentWindow).googlefc;
    if (!cmp?.showRevocationMessage) return;
    event.preventDefault();
    cmp.callbackQueue.push({ CONSENT_API_READY: () => cmp.showRevocationMessage?.() });
  }
  return (
    <nav aria-label="Privacy choices" className="racira-page-container py-4 text-xs text-muted-foreground">
      <a href="/?privacy-choices=1" data-privacy-choices="true" onClick={open} className="hover:text-foreground transition-colors">Privacy and cookie settings</a>
    </nav>
  );
}
