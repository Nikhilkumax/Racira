export const ADSENSE_CLIENT = "ca-pub-2583149493013973";

type ConsentData = {
  eventStatus?: string;
  cmpStatus?: string;
  gdprApplies?: boolean;
  listenerId?: number;
  purpose?: { consents?: Record<string, boolean> };
  vendor?: { consents?: Record<string, boolean> };
};
type ConsentCallback = (data: ConsentData, success: boolean) => void;
export type ConsentWindow = Window & {
  googlefc?: {
    callbackQueue: Array<{ CONSENT_API_READY: () => void }>;
    showRevocationMessage?: () => void;
  };
  __tcfapi?: (command: string, version: number, callback: ConsentCallback, parameter?: number) => void;
};

/** Only call after route eligibility and the account configuration gate pass. */
export function startGoogleConsent(win: ConsentWindow, doc: Document) {
  let disposed = false;
  let ad: HTMLScriptElement | undefined;
  let listenerId: number | undefined;
  const initialPath = win.location.pathname;
  const forbidden = () => Boolean(doc.querySelector('[data-no-ads="true"]'));
  const reload = () => { if (!disposed) win.location.reload(); };
  win.googlefc = win.googlefc || { callbackQueue: [] };
  win.googlefc.callbackQueue = win.googlefc.callbackQueue || [];
  win.googlefc.callbackQueue.push({ CONSENT_API_READY: () => {
    if (disposed || forbidden()) return;
    win.__tcfapi?.("addEventListener", 2, (data, success) => {
      if (disposed || !success || !data || data.cmpStatus === "error") return;
      listenerId = data.listenerId;
      if (!["tcloaded", "useractioncomplete"].includes(data.eventStatus || "")) return;
      const granted = data.gdprApplies === false || (data.gdprApplies === true &&
        data.purpose?.consents?.["1"] === true && data.vendor?.consents?.["755"] === true);
      if (!granted) { if (ad) reload(); return; }
      if (ad || forbidden()) return;
      ad = doc.createElement("script");
      ad.async = true;
      ad.crossOrigin = "anonymous";
      ad.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;
      ad.dataset.adsenseVerify = "true";
      doc.head.appendChild(ad);
    });
    if (new URL(win.location.href).searchParams.get("privacy-choices") === "1") {
      // A legal-page link opens a fresh eligible document before loading the CMP.
      win.googlefc?.callbackQueue.push({ CONSENT_API_READY: () => {
        if (!disposed) win.googlefc?.showRevocationMessage?.();
      } });
      const url = new URL(win.location.href);
      url.searchParams.delete("privacy-choices");
      win.history.replaceState(win.history.state, "", url.href);
    }
  } });
  const cmp = doc.createElement("script");
  cmp.async = true;
  cmp.src = "https://fundingchoicesmessages.google.com/i/pub-2583149493013973?ers=1";
  cmp.dataset.raciraCmp = "true";
  doc.head.appendChild(cmp);

  // Removing a script cannot undo its execution. Use a new document for route
  // changes while Google's runtime is present, including router.push/back.
  const navigate = (event: MouseEvent) => {
    const link = (event.target as Element)?.closest?.("a[href]") as HTMLAnchorElement | null;
    if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || link.target === "_blank" || link.hasAttribute("download") || link.hasAttribute("data-privacy-choices")) return;
    const url = new URL(link.href, win.location.href);
    if (url.origin !== win.location.origin || (url.pathname === win.location.pathname && url.search === win.location.search)) return;
    event.preventDefault(); event.stopPropagation(); win.location.assign(url.href);
  };
  const push = win.history.pushState;
  const replace = win.history.replaceState;
  const guard = (original: History["pushState"]): History["pushState"] => function (data, unused, url) {
    const target = url == null ? null : new URL(String(url), win.location.href);
    if (target && target.origin === win.location.origin && target.pathname !== win.location.pathname) {
      win.location.assign(target.href);
      return;
    }
    original.call(win.history, data, unused, url);
  };
  const guardedPush = guard(push), guardedReplace = guard(replace);
  win.history.pushState = guardedPush;
  win.history.replaceState = guardedReplace;
  win.addEventListener("popstate", reload);
  doc.addEventListener("click", navigate, true);
  const observer = new MutationObserver(() => { if (forbidden()) reload(); });
  observer.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-no-ads"] });
  return () => {
    disposed = true;
    observer.disconnect();
    doc.removeEventListener("click", navigate, true);
    win.removeEventListener("popstate", reload);
    if (win.history.pushState === guardedPush) win.history.pushState = push;
    if (win.history.replaceState === guardedReplace) win.history.replaceState = replace;
    if (listenerId !== undefined) win.__tcfapi?.("removeEventListener", 2, () => {}, listenerId);
    cmp.remove(); ad?.remove();
    if (win.location.pathname !== initialPath || forbidden()) win.location.reload();
  };
}
