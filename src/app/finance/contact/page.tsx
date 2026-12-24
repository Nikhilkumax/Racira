import type { Metadata } from "next";
import { PageShell } from "@/domains/finance/blog/page-shell";
import { FinanceContainer } from "@/domains/finance/blog/finance-container";
import { ContactForm } from "./contact-form";
import { Mail } from "lucide-react";
import Link from "next/link";
import { site as FINANCE_SITE } from "@/domains/finance/site";
import { FINANCE_CONTACT_EMAIL, financeHref } from "@/domains/finance/site-config";

export const revalidate = 300;

export const metadata: Metadata = {
  title: `Contact — ${FINANCE_SITE.copyrightName}`,
  description: `Contact ${FINANCE_SITE.copyrightName} with story tips, corrections, or editorial questions.`,
  openGraph: {
    title: `Contact — ${FINANCE_SITE.copyrightName}`,
    description: `Contact ${FINANCE_SITE.copyrightName} with story tips, corrections, or editorial questions.`,
    url: financeHref("/contact"),
  },
  alternates: {
    canonical: financeHref("/contact"),
  },
};

// Server page owns the shell; the form is a client island. (The page must not
// be "use client" — PageShell renders the async SiteFooter, which cannot run
// client-side.)
export default function Contact() {
  return (
    <PageShell>
      <section className="py-16 lg:py-24">
        <FinanceContainer className="grid gap-12 md:grid-cols-2">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-primary">Contact</div>
            <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight md:text-5xl">Tell us what you're working on.</h1>
            <p className="mt-4 text-muted-foreground">
              Story tips, corrections, partnership questions — we read everything.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 text-sm text-muted-foreground">
              <Mail className="h-4 w-4" />
              <a href={`mailto:${FINANCE_CONTACT_EMAIL}`} className="hover:text-foreground underline">
                {FINANCE_CONTACT_EMAIL}
              </a>
            </div>
          </div>
          <div>
            <ContactForm />
            <p className="mt-4 text-xs text-muted-foreground">
              By sending a message you agree to our{" "}
              <Link href={financeHref("/privacy")} className="underline hover:text-foreground">
                Privacy Policy
              </Link>
              .
            </p>
          </div>
        </FinanceContainer>
      </section>
    </PageShell>
  );
}
