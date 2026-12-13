const ADSENSE_CLIENT = "ca-pub-2583149493013973";

/**
 * Renders AdSense site verification markup inside <head> when
 * NEXT_PUBLIC_ADSENSE_VERIFY is explicitly set to "snippet" or "meta".
 * Renders nothing when unset or set to any other value.
 */
export function AdSenseVerification() {
  const mode = process.env.NEXT_PUBLIC_ADSENSE_VERIFY;

  if (mode === "snippet") {
    return (
      <script
        async
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
        crossOrigin="anonymous"
      />
    );
  }

  if (mode === "meta") {
    return <meta name="google-adsense-account" content={ADSENSE_CLIENT} />;
  }

  return null;
}
