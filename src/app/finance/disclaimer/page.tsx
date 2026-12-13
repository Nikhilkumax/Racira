import { Metadata } from "next";
import { site as FINANCE_SITE } from "@/domains/finance/site";
import { LegalPage } from "@/domains/finance/blog/legal-page";
import {
  FINANCE_CONTACT_EMAIL,
  LEGAL_LAST_UPDATED,
  financeHref,
} from "@/domains/finance/site-config";

export const metadata: Metadata = {
  title: `Disclaimer — ${FINANCE_SITE.copyrightName}`,
  description: `Important disclaimers regarding the educational content published on ${FINANCE_SITE.copyrightName}.`,
  robots: { index: false, follow: true },
  openGraph: {
    title: `Disclaimer — ${FINANCE_SITE.copyrightName}`,
    description: `Important disclaimers regarding the educational content published on ${FINANCE_SITE.copyrightName}.`,
    url: financeHref("/disclaimer"),
  },
  alternates: {
    canonical: financeHref("/disclaimer"),
  },
};

export default function Disclaimer() {
  return (
    <LegalPage
      title="Disclaimer"
      updated={LEGAL_LAST_UPDATED}
      summary={`Please read this disclaimer to understand the scope and intended use of the writing published across ${FINANCE_SITE.copyrightName}.`}
      highlight={{
        title: "Important notice",
        body: "Racira Finance does not provide personalised investment recommendations.",
      }}
      sections={[
        {
          heading: "Educational content only",
          body: [
            `All articles, guides, essays, and analyses on ${FINANCE_SITE.copyrightName} are written exclusively for general educational and informational purposes. Our goal is to explain complex market structures, macroeconomic principles, and corporate disclosures in plain language.`,
            "Racira Finance does not provide personalised investment recommendations.",
          ],
        },
        {
          heading: "Not investment, tax or legal advice",
          body: [
            "Nothing on this site should be construed as an offer, solicitation, or recommendation to buy, hold, or sell any security, fund, commodity, or financial instrument. Content published here does not consider your personal financial situation, risk profile, or tax jurisdiction, and should never substitute for individual professional advice.",
          ],
        },
        {
          heading: "Markets carry risk",
          body: [
            "All market investments carry substantial risk, including the possible loss of principal capital. You should never invest money that you cannot afford to lose completely.",
            {
              list: [
                "Past performance is not a guide to future results.",
                "Historical price charts, returns, and scenario models are presented solely for contextual and illustrative purposes.",
                "Asset values can fluctuate dramatically due to regulatory shifts, economic cycles, and liquidity conditions.",
              ],
            },
          ],
        },
        {
          heading: "Do your own research and consult a qualified professional",
          body: [
            "You are solely responsible for your own financial evaluations and decisions. Before executing any trades, allocating capital, or implementing financial strategies, you should conduct independent due diligence and consult a licensed, independent financial, tax, or legal advisor.",
          ],
        },
        {
          heading: "Our authors' positions",
          body: [
            "Authors, analysts, and contributors writing for Racira Finance may hold personal investments or commercial positions in securities, companies, or digital assets that they analyze in their articles, unless stated otherwise. We encourage transparency and disclose material affiliations where relevant to maintain editorial integrity.",
          ],
        },
        {
          heading: "Accuracy and updates",
          body: [
            "We make every effort to cite reliable primary data and keep our work updated. However, economic indicators and company data update continuously. We do not warrant that all figures remain current or error-free. If you spot an inaccuracy, please notify us at [${FINANCE_CONTACT_EMAIL}](mailto:${FINANCE_CONTACT_EMAIL}).",
          ],
        },
      ]}
    />
  );
}
