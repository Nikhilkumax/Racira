import { Metadata } from "next";
import { site as FINANCE_SITE } from "@/domains/finance/site";
import { LegalPage } from "@/domains/finance/blog/legal-page";
import {
  FINANCE_CONTACT_EMAIL,
  LEGAL_LAST_UPDATED,
  financeHref,
} from "@/domains/finance/site-config";

export const metadata: Metadata = {
  title: `Editorial Standards — ${FINANCE_SITE.copyrightName}`,
  description: `Our principles, research methodology, corrections policy, and editorial guidelines at ${FINANCE_SITE.copyrightName}.`,
  robots: { index: false, follow: true },
  openGraph: {
    title: `Editorial Standards — ${FINANCE_SITE.copyrightName}`,
    description: `Our principles, research methodology, corrections policy, and editorial guidelines at ${FINANCE_SITE.copyrightName}.`,
    url: financeHref("/editorial-standards"),
  },
  alternates: {
    canonical: financeHref("/editorial-standards"),
  },
};

export default function EditorialStandards() {
  return (
    <LegalPage
      title="Editorial Standards"
      updated={LEGAL_LAST_UPDATED}
      summary={`At ${FINANCE_SITE.copyrightName}, we publish evidence-driven, patient writing designed to help readers understand money and markets deeply. Here is how we research, write, verify, and maintain our work.`}
      sections={[
        {
          heading: "How we research",
          body: [
            "We approach every topic with curiosity, discipline, and healthy skepticism. We don't chase breaking headlines, social media buzz, or short-term speculative hype. Our focus is on durable concepts, long-term trends, and deep operational analysis.",
            {
              list: [
                "Every premise is grounded in verified documentation, not rumor or secondary hearsay.",
                "Complex financial models, ratios, and formulas are broken down into plain, readable language.",
                "We distinguish clearly between factual reporting, economic consensus, and editorial interpretation.",
              ],
            },
          ],
        },
        {
          heading: "Sources and primary data",
          body: [
            "Our analysis relies on primary source documents whenever they exist. We cite and link directly to original materials so readers can inspect the data for themselves:",
            {
              list: [
                "Official regulatory filings, annual reports, and prospectuses.",
                "Central bank disclosures, monetary policy releases, and interest rate decisions.",
                "Peer-reviewed academic research papers and institutional economic datasets.",
              ],
            },
          ],
        },
        {
          heading: "Updates and review cycle",
          body: [
            "Economic policies, interest rates, and regulatory frameworks evolve continuously. We conduct regular editorial audits of our core guides and explainer articles to keep information timely and accurate.",
            "To provide complete transparency, every article displays its original publication date alongside the date it was last reviewed and updated.",
          ],
        },
        {
          heading: "Corrections policy",
          body: [
            "We hold our work to exacting standards, but when errors occur, we correct them promptly, visibly, and without hesitation.",
            {
              list: [
                "Substantive factual corrections are marked prominently at the top of the article, specifying what was changed and when.",
                "Minor typographical corrections that do not alter the factual meaning are corrected directly in the text.",
                `If you spot a factual inaccuracy or have documentation that challenges a figure in our coverage, please email us directly at [${FINANCE_CONTACT_EMAIL}](mailto:${FINANCE_CONTACT_EMAIL}).`,
              ],
            },
          ],
        },
        {
          heading: "Editorial independence",
          body: [
            "Our editorial room operates with strict independence from commercial operations. What we cover and how we evaluate companies, markets, or strategies is determined solely by our editorial team.",
            {
              list: [
                "Advertising never influences our coverage, ratings, or topic selection.",
                "Any sponsored editorial content, advertorials, or affiliate relationships are always clearly and conspicuously labelled.",
                "We do not accept paid placements disguised as independent editorial analysis.",
              ],
            },
          ],
        },
        {
          heading: "Our authors",
          body: [
            "Articles on Racira Finance are authored by experienced practitioners, financial analysts, and specialist writers. Every article features a clear author byline, professional role, and a brief biography detailing their background and relevant subject-matter expertise.",
          ],
        },
        {
          heading: "Contact the editorial desk",
          body: [
            `We welcome story tips, constructive criticism, and inquiries from our readers. You can reach our editorial desk directly at [${FINANCE_CONTACT_EMAIL}](mailto:${FINANCE_CONTACT_EMAIL}) or through our [contact page](${financeHref("/contact")}).`,
          ],
        },
      ]}
    />
  );
}
