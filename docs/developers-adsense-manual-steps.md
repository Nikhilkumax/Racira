# Developer Tools advertising release checklist

This work is local. No push, deployment, AdSense account update or live-site
verification is authorized until the owner approves it. A passing local tool
audit does not establish AdSense approval or publication of a certified message.

## Owner actions in AdSense

1. Confirm `racira.com` belongs to publisher `pub-2583149493013973`. Confirm the
   site is added to the account and its verification/review status is correct.
2. In **Privacy & messaging → European regulations**, create or edit a message
   associated with `racira.com`. Set the site name and privacy URL to
   `https://racira.com/privacy-policy`. Include consent, do-not-consent and manage
   options. Cover the EEA, United Kingdom and Switzerland; review message
   languages, vendors, purposes and consent revocation settings. Publish it.
3. In the message's **Settings → Consent mode**, enable advertising consent
   signals (ad storage, ad user data and ad personalization). Enable analytics
   consent signals if deploying Google Analytics; this code does not deploy it.
4. Verify Google's generated publisher/CMP integration against the account's
   current instructions. The local integration loads the publisher-specific
   Funding Choices message first and waits for a successful TCF v2 callback.
   Until that succeeds, the advertising script stays blocked. No custom banner
   is represented as a certified CMP.
5. Leave `NEXT_PUBLIC_GOOGLE_CMP_ENABLED` unset until the published message and
   account setup are ready. To enable the integration for an approved deployment,
   set `NEXT_PUBLIC_GOOGLE_CMP_ENABLED=true` and
   `NEXT_PUBLIC_ADSENSE_VERIFY=snippet`, then rebuild. Both are build-time public
   configuration. `NEXT_PUBLIC_ADSENSE_VERIFY=meta` verifies the account without
   loading CMP or advertising scripts. `ads.txt` remains available in every mode.
6. After site approval, review Auto ads settings and placements if you intend to
   serve ads. This change does not insert manual ad units. Check AdSense's page
   exclusions for all legal pages, unavailable pages and
   errors. The application independently refuses tags there and starts a fresh
   document for navigation after third-party execution. Page exclusions are an
   additional account-level safeguard.
7. Verify `nikhil@racira.com` receives mail; the address is the existing project
   configuration. Delivery has not been tested and no email has been sent.

## After push/deployment approval

Run the production browser suites against `https://racira.com` and repeat the
whole-site crawl. Do not run a production server or build with a development
fallback. Do not attach source, public or node_modules through links or junctions.

Use real regional sessions for EEA, UK and Switzerland, plus an outside-region
session. Verify the published message, accept/reject/manage/revoke flows, and
the footer's Google-provided **Privacy and cookie settings** link. In Tag
Assistant, verify defaults precede any tag and that choices update
`ad_storage`, `analytics_storage`, `ad_user_data`, and `ad_personalization`.
Consent defaults grant all four globally, with a region-specific denied override
for the 30 EEA countries, the UK (`GB`) and Switzerland (`CH`). Both default
commands precede Google loaders. Google's configured message owns the
consent updates; the application does not infer personalization from TCF purpose
1. No ad tag is loaded for a covered user without purpose-1 and Google-vendor
consent. Outside the covered region, a successful CMP callback still precedes
ad loading; granted defaults apply unless the provider updates them.

Check direct visits, click navigation, router navigation and browser history
from an ad-enabled tool to legal, hidden and missing pages. Confirm no inherited
ad execution, ad elements or new ad requests. Check real error pages as well.
The automated error-marker check simulates the error boundary marker; it does
not claim to induce every possible hosting/server failure.

AdSense approval, actual regional message behavior, real ad fill and hosting
configuration remain **NOT TESTED** until these live checks are completed.

## References

- [European regulations messages](https://support.google.com/adsense/answer/10961068?hl=en)
- [Consent mode settings in AdSense](https://support.google.com/adsense/answer/16053245?hl=en)
- [Consent Mode defaults and updates](https://developers.google.com/tag-platform/security/guides/consent)
- [Privacy & Messaging API and revocation](https://developers.google.com/funding-choices/fc-api-docs?hl=en)
- [Privacy-policy URL requirements](https://support.google.com/adsense/answer/10961370?hl=en-GB)
