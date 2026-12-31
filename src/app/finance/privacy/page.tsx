import { Metadata } from "next";
import { site as FINANCE_SITE } from "@/domains/finance/site";
import { LegalPage } from "@/domains/finance/blog/legal-page";
import {
  FINANCE_CONTACT_EMAIL,
  LEGAL_LAST_UPDATED,
  financeHref,
} from "@/domains/finance/site-config";

export const revalidate = 300;

export const metadata: Metadata = {
  title: `Privacy Policy — ${FINANCE_SITE.copyrightName}`,
  description: `How ${FINANCE_SITE.copyrightName} collects, uses, and protects your information.`,
  openGraph: {
    title: `Privacy Policy — ${FINANCE_SITE.copyrightName}`,
    description: `How ${FINANCE_SITE.copyrightName} collects, uses, and protects your information.`,
    url: financeHref("/privacy"),
  },
  alternates: {
    canonical: financeHref("/privacy"),
  },
};

export default function Privacy() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated={LEGAL_LAST_UPDATED}
      summary={`This policy explains what personal information ${FINANCE_SITE.copyrightName} collects, how we use it, and how we protect your privacy when you read our articles or contact our team.`}
      highlight={{
        title: "Our privacy commitment",
        body: "Contact form messages are kept for 12 months and are not sold. Website requests and advertising cookies are described below and in the platform privacy policy.",
      }}
      sections={[
        {
          heading: "What we collect",
          body: [
            "When you submit an inquiry through our contact form, we collect your name, email address, an optional subject line, and the message you write. We do not require account registration or personal details to read any public article on our site.",
          ],
        },
        {
          heading: "How we use it",
          body: [
            "We use the details you submit through the contact form solely to read, evaluate, and reply to your message. We do not use your contact information for marketing campaigns, and we never sell, rent, or trade your data with any third party.",
          ],
        },
        {
          heading: "How long we keep it",
          body: [
            "We retain contact submissions only as long as needed to address your inquiry and maintain an accurate editorial record:",
            {
              list: [
                "Contact messages are retained for 12 months from the date of submission.",
                "Messages older than 12 months are permanently deleted from our database.",
                `You can ask us to delete your message earlier at any time by emailing [${FINANCE_CONTACT_EMAIL}](mailto:${FINANCE_CONTACT_EMAIL}).`,
              ],
            },
          ],
        },
        {
          heading: "Who can see it",
          body: [
            "Access to contact form submissions is restricted exclusively to members of the Racira Finance editorial team. No external commercial parties or unauthorised individuals have access to your messages.",
          ],
        },
        {
          heading: "Hosting and database providers",
          body: [
            "Our web infrastructure is hosted on Vercel and our database is hosted on Supabase. Both providers act as data processors on our behalf under data protection agreements, storing and serving data strictly to run the site.",
          ],
        },
        {
          heading: "Cookies",
          body: [
            "The editor administration panel uses essential session cookies strictly required for authenticated editorial staff to log in and manage content. Public advertising pages can also use cookies from Google's consent and advertising services when that integration is enabled.",
            "Advertising and analytics cookies, including those used by Google AdSense, are covered in the [Racira platform Privacy Policy](/privacy-policy). Please refer to that document for platform-wide cookie and tracking disclosures.",
          ],
        },
        {
          heading: "Your choices and deletion requests",
          body: [
            `You have full control over any personal details you share with us. If you would like us to review, update, or permanently delete a message you sent, email our team at [${FINANCE_CONTACT_EMAIL}](mailto:${FINANCE_CONTACT_EMAIL}) and we will process your request promptly.`,
          ],
        },
        {
          heading: "Changes to this policy",
          body: [
            "We may revise this privacy policy from time to time to reflect updates to our site or operational procedures. Any updates will be posted here with a revised Last updated date.",
          ],
        },
      ]}
    />
  );
}
