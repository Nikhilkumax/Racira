"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { isAdvertisingRoute } from "@/lib/advertising/route-policy";
export { isAdvertisingRoute } from "@/lib/advertising/route-policy";

const CLIENT = "ca-pub-2583149493013973";
type ConsentData = { eventStatus?: string; cmpStatus?: string; gdprApplies?: boolean; purpose?: { consents?: Record<string, boolean> }; vendor?: { consents?: Record<string, boolean> } };
type ConsentWindow = Window & { __tcfapi?: (command: string, version: number, callback: (data: ConsentData, success: boolean) => void) => void };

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
    // Ownership verification is server-rendered by root metadata in meta mode.
    if (mode === "meta") return;
    if (!pathname || !isAdvertisingRoute(pathname, financePath) || document.querySelector('[data-no-ads="true"]')) return;
    // Enable only AFTER publishing Google's certified European regulations
    // message and enabling Consent Mode in the AdSense account.
    if (mode !== "snippet" || process.env.NEXT_PUBLIC_GOOGLE_CMP_ENABLED !== "true") return;
    let disposed = false, ad: HTMLScriptElement | undefined, timer: ReturnType<typeof setInterval> | undefined;
    const cmp = document.createElement("script");
    cmp.async = true;
    cmp.src = "https://fundingchoicesmessages.google.com/i/pub-2583149493013973?ers=1";
    cmp.dataset.raciraCmp = "true";
    const reload = () => { if (!disposed) window.location.reload(); };
    const listen = () => {
      const api = (window as ConsentWindow).__tcfapi;
      if (!api) return;
      clearInterval(timer);
      api("addEventListener", 2, (data, success) => {
        if (disposed || !success || data.cmpStatus === "error") return;
        if (!["tcloaded", "useractioncomplete"].includes(data.eventStatus || "")) return;
        const granted = data.gdprApplies === false || (data.gdprApplies === true && data.purpose?.consents?.["1"] === true && data.vendor?.consents?.["755"] === true);
        if (!granted) { if (ad) reload(); return; }
        if (ad || document.querySelector('[data-no-ads="true"]')) return;
        ad = document.createElement("script"); ad.async = true; ad.crossOrigin = "anonymous";
        ad.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CLIENT}`;
        ad.dataset.adsenseVerify = "true";
        document.head.appendChild(ad);
      });
    };
    cmp.onload = listen;
    document.head.appendChild(cmp);
    timer = setInterval(listen, 250);
    // A new document clears third-party execution before legal/error routes.
    const navigate = (event: MouseEvent) => {
      const link = (event.target as Element)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || link.target === "_blank" || link.hasAttribute("download")) return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || (url.pathname === location.pathname && url.search === location.search)) return;
      event.preventDefault(); event.stopPropagation(); location.assign(url.href);
    };
    document.addEventListener("click", navigate, true);
    const observer = new MutationObserver(() => { if (document.querySelector('[data-no-ads="true"]')) reload(); });
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-no-ads"] });
    return () => {
      disposed = true; clearInterval(timer); observer.disconnect();
      document.removeEventListener("click", navigate, true); cmp.remove(); ad?.remove();
      window.location.reload();
    };
  }, [pathname, financePath]);
  return null;
}
