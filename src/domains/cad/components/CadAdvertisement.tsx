import { ADSENSE_CLIENT } from "@/lib/advertising/google-consent";

export function CadAdvertisement() {
  const slot = process.env.NEXT_PUBLIC_CAD_AD_SLOT;
  if (process.env.NEXT_PUBLIC_ADSENSE_VERIFY !== "snippet" ||
    process.env.NEXT_PUBLIC_GOOGLE_CMP_ENABLED !== "true" || !slot || !/^\d+$/.test(slot)) return null;

  return (
    <aside aria-label="Advertisement" className="mt-16 hidden min-[348px]:block">
      <p className="mb-2 text-xs text-muted-foreground">Advertisement</p>
      <ins className="adsbygoogle" style={{ display: "inline-block", width: 300, height: 250 }}
        data-ad-client={ADSENSE_CLIENT} data-ad-slot={slot} data-cad-ad-slot="true" />
    </aside>
  );
}
