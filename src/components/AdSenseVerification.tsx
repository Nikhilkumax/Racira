"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { isColorHeld } from "@/domains/colors/hold";

const ADSENSE_CLIENT = "ca-pub-2583149493013973";

/**
 * Renders AdSense site verification markup inside <head> when
 * NEXT_PUBLIC_ADSENSE_VERIFY is explicitly set to "snippet" or "meta".
 * Renders nothing when unset or set to any other value.
 */
export function AdSenseVerification() {
  const pathname = usePathname();
  const mode = process.env.NEXT_PUBLIC_ADSENSE_VERIFY;
  const verification = useRef<HTMLScriptElement | HTMLMetaElement | null>(null);

  useEffect(() => () => {
    verification.current?.remove();
    verification.current = null;
  }, []);

  useEffect(() => {
    if (!pathname || (mode !== "snippet" && mode !== "meta")) return;
    const [, domain, rawSlug] = pathname.split("/");
    let suppressed = false;
    if (domain === "colors" && rawSlug) {
      try {
        suppressed = isColorHeld(decodeURIComponent(rawSlug)) || Boolean(document.querySelector('[data-no-ads="true"]'));
      } catch {
        suppressed = true;
      }
    }
    if (suppressed) {
      verification.current?.remove();
      verification.current = null;
      return;
    }
    if (verification.current) return;
    const tag = mode === "snippet" ? document.createElement("script") : document.createElement("meta");
    if (tag instanceof HTMLScriptElement) {
      tag.async = true;
      tag.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;
      tag.crossOrigin = "anonymous";
    } else {
      tag.name = "google-adsense-account";
      tag.content = ADSENSE_CLIENT;
    }
    tag.dataset.adsenseVerify = "true";
    document.head.appendChild(tag);
    verification.current = tag;
  }, [mode, pathname]);

  return null;
}
