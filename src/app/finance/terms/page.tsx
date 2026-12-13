import { Metadata } from "next";
import { site as FINANCE_SITE } from "@/domains/finance/site";
import { LegalPage } from "@/domains/finance/blog/legal-page";
import {
  FINANCE_CONTACT_EMAIL,
  LEGAL_LAST_UPDATED,
  financeHref,
} from "@/domains/finance/site-config";

export const metadata: Metadata = {
  title: `Terms of Use — ${FINANCE_SITE.copyrightName}`,
  description: `Terms and conditions governing your access to and use of ${FINANCE_SITE.copyrightName}.`,
  robots: { index: false, follow: true },
  openGraph: {
    title: `Terms of Use — ${FINANCE_SITE.copyrightName}`,
    description: `Terms and conditions governing your access to and use of ${FINANCE_SITE.copyrightName}.`,
    url: financeHref("/terms"),
  },
  alternates: {
    canonical: financeHref("/terms"),
  },
};

export default function Terms() {
  return (
    <LegalPage
      title="Terms of Use"
      updated={LEGAL_LAST_UPDATED}
      summary={`These terms govern your access to and use of ${FINANCE_SITE.copyrightName}. Please read them carefully before exploring our articles and resources.`}
      sections={[
        {
          heading: "Acceptance",
          body: [
            `By visiting or reading ${FINANCE_SITE.copyrightName}, you agree to these Terms of Use. If you do not agree with any part of these terms, please discontinue using the site.`,
          ],
        },
        {
          heading: "What this site is for",
          body: [
            `${FINANCE_SITE.copyrightName} publishes independent long-form analysis, market explainers, and educational articles on personal finance, investing, and the global economy. All material is provided solely for general educational purposes.`,
          ],
        },
        {
          heading: "No professional advice",
          body: [
            `Nothing published on this website constitutes financial, investment, legal, tax, or accounting advice. For more details on the scope of our writing, please read our [Disclaimer](${financeHref("/disclaimer")}).`,
          ],
        },
        {
          heading: "Accuracy",
          body: [
            "We strive for rigorous accuracy and rely on primary sources wherever possible. However, economic conditions, regulations, and market data change rapidly. We cannot guarantee that all published information remains complete, current, or error-free at all times.",
          ],
        },
        {
          heading: "Intellectual property and quoting us",
          body: [
            `All articles, graphics, data charts, and design elements on ${FINANCE_SITE.copyrightName} are protected by copyright and intellectual property laws.`,
            {
              list: [
                "Short excerpts and quotes are welcome for review, discussion, or commentary, provided you credit Racira Finance and provide a direct link to the original article.",
                "Republishing, syndicating, or distributing our articles in full without prior written consent is strictly prohibited.",
              ],
            },
          ],
        },
        {
          heading: "Messages you send us",
          body: [
            "When you submit story tips, feedback, or corrections through our contact form, you grant us permission to read and evaluate your submission. We will never publish your personal contact details or private messages without your explicit consent.",
          ],
        },
        {
          heading: "Third-party links",
          body: [
            "Our articles frequently link to regulatory filings, central bank disclosures, and outside research for citation purposes. We have no control over third-party websites and assume no responsibility for their content, availability, or privacy practices.",
          ],
        },
        {
          heading: "Limitation of liability",
          body: [
            `${FINANCE_SITE.copyrightName}, its publishers, and its contributing authors will not be liable for any financial losses, damages, or adverse outcomes resulting from decisions made in reliance on content found on this site.`,
          ],
        },
        {
          heading: "Changes",
          body: [
            "We may update these terms occasionally to reflect changes in our service or applicable law. Revised terms become effective upon posting to this page with an updated Last updated date.",
          ],
        },
        {
          heading: "Governing law",
          body: [
            "These terms are governed by the laws of India, and the courts of India have jurisdiction over any dispute arising from them.",
          ],
        },
        {
          heading: "Contact",
          body: [
            `If you have questions or feedback regarding these terms, reach out to our team at [${FINANCE_CONTACT_EMAIL}](mailto:${FINANCE_CONTACT_EMAIL}).`,
          ],
        },
      ]}
    />
  );
}
