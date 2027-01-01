"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { isAdvertisingRoute } from "@/lib/advertising/route-policy";
export { isAdvertisingRoute } from "@/lib/advertising/route-policy";

import { startGoogleConsent } from "@/lib/advertising/google-consent";

export function AdSenseVerification() {
  const pathname = usePathname();
  const [financePath, setFinancePath] = useState<string | null>(null);
  useEffect(() => {
    if (!pathname?.startsWith("/finance") || process.env.NEXT_PUBLIC_ADSENSE_VERIFY !== "snippet" || process.env.NEXT_PUBLIC_GOOGLE_CMP_ENABLED !== "true") return;
    const update = () => setFinancePath(document.querySelector('[data-advertising-path]')?.getAttribute('data-advertising-path') ?? null);
    update();
    // Covers streamed content and removes stale eligibility on navigation.
    const observer = new MutationObserver(update);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-advertising-path'] });
    return () => observer.disconnect();
  }, [pathname]);
  useEffect(() => {
    const mode = process.env.NEXT_PUBLIC_ADSENSE_VERIFY;
    if (!pathname || !isAdvertisingRoute(pathname, financePath) || document.querySelector('[data-no-ads="true"]')) return;
    // Enable only AFTER publishing Google's certified European regulations
    // message and enabling Consent Mode in the AdSense account.
    if (mode !== "snippet" || process.env.NEXT_PUBLIC_GOOGLE_CMP_ENABLED !== "true") return;
    if ((pathname === "/writing" || pathname.startsWith("/writing/")) && !document.querySelector("ins[data-writing-ad-slot]")) return;
    return startGoogleConsent(window, document);
  }, [pathname, financePath]);
  return null;
}
