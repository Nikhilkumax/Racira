"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { isAdvertisingRoute } from "@/lib/advertising/route-policy";
export { isAdvertisingRoute } from "@/lib/advertising/route-policy";

export function AdSenseVerification() {
  const pathname = usePathname();
  const [publishedPath, setPublishedPath] = useState<string | null>(null);
  useEffect(() => {
    const domain = pathname?.split("/")[1];
    if ((domain !== "finance" && domain !== "typography" && domain !== "cad" && domain !== "calculator") || process.env.NEXT_PUBLIC_ADSENSE_VERIFY !== "snippet" || process.env.NEXT_PUBLIC_GOOGLE_CMP_ENABLED !== "true") return;
    const update = () => setPublishedPath(document.querySelector('[data-advertising-path]')?.getAttribute('data-advertising-path') ?? null);
    update();
    // Covers streamed content and removes stale eligibility on navigation.
    const observer = new MutationObserver(update);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-advertising-path'] });
    return () => observer.disconnect();
  }, [pathname]);
  useEffect(() => {
    const mode = process.env.NEXT_PUBLIC_ADSENSE_VERIFY;
    if (!pathname || !isAdvertisingRoute(pathname, publishedPath) || document.querySelector('[data-no-ads="true"]')) return;
    // Enable only AFTER publishing Google's certified European regulations
    // message and enabling Consent Mode in the AdSense account.
    if (mode !== "snippet" || process.env.NEXT_PUBLIC_GOOGLE_CMP_ENABLED !== "true") return;
    if ((pathname === "/writing" || pathname.startsWith("/writing/")) && !document.querySelector("ins[data-writing-ad-slot]")) return;
    if (pathname.startsWith("/cad/") && !document.querySelector("ins[data-cad-ad-slot]")) return;
    if (pathname.startsWith("/calculator/") && !document.querySelector("ins[data-calculator-ad-slot]")) return;
    let cancelled = false;
    let stop: (() => void) | undefined;
    void import("@/lib/advertising/google-consent").then(({ startGoogleConsent }) => {
      if (!cancelled && window.location.pathname === pathname && !document.querySelector('[data-no-ads="true"]')) {
        stop = startGoogleConsent(window, document);
      }
    }).catch(() => {
      if (!cancelled) console.error("Racira could not initialize the advertising consent loader.");
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  }, [pathname, publishedPath]);
  return null;
}
