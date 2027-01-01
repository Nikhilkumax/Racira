import Breadcrumb from "@/components/Breadcrumb";
import { CONTACT_EMAIL } from "@/lib/site/operator";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service — Racira",
  description: "Racira's terms of service for using our browser-based tools.",
  alternates: {
    canonical: "/terms-of-service",
  },
};

const TermsOfService = () => (
  <>
    <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Terms of Service" }]} />
    <div className="racira-page-container py-8 prose-finance">
      <h1 className="text-3xl font-extrabold mb-6 text-foreground">Terms of Service</h1>
      <p><strong>Last updated:</strong> December 30, 2026</p>

      <h2>Acceptance of Terms</h2>
      <p>
        By accessing and using Racira, you agree to these Terms of Service. If you do not
        agree, please do not use our website.
      </p>

      <h2>Use of Our Tools</h2>
      <p>
        Racira provides a suite of browser-based tools across multiple categories,
        including calculators, PDF, audio, color, typography, writing, CAD, developer
        utilities and voice synthesis, alongside the Finance editorial section.
        Only features available on public pages are offered; hidden or retired pages
        are not promises of an available service. Tools are provided for informational,
        educational and general utility purposes. Projections may be estimates, while
        formatters, encoders and parsers follow their stated supported behavior and limits.
        They do not constitute financial, investment, tax, legal, medical, or other
        professional advice.
      </p>

      <h2>No Guarantee of Accuracy</h2>
      <p>
        While we strive for accuracy, we make no warranties or guarantees regarding the
        accuracy, completeness, or reliability of any results produced by our tools.
        Actual outcomes may differ based on factors not accounted for by our tools.
        Always consult a qualified professional for advice specific to your situation.
      </p>

      <h2>Acceptable Use</h2>
      <p>
        You agree not to misuse our website, attempt to disrupt its operation, or use it
        for any unlawful purpose. You are responsible for the content you process with
        our tools and must ensure you have the rights to any files or material you use
        with them.
      </p>

      <h2>Drafts and Exports</h2>
      <p>
        Use the storage and export information on the tool page when deciding how to keep your work.
        Keep your own copy of material you need later. Before distributing an export, review its wording,
        quotes, references and destination-specific formatting.
      </p>

      <h2>Intellectual Property</h2>
      <p>
        Racira's original content, design and code are protected by applicable
        intellectual property laws. Third-party libraries, fonts, assets and other
        materials retain their respective ownership and license terms. You retain
        your rights in material you supply; using a converter does not transfer
        ownership of that input to Racira or remove third-party rights in it.
      </p>

      <h2>Limitation of Liability</h2>
      <p>
        Any limitation of liability applies to the extent permitted by applicable law.
        Statutory rights that cannot be excluded continue to apply.
      </p>

      <h2>Third-Party Links</h2>
      <p>
        Our website may contain links to third-party websites. We are not responsible for
        the content or practices of these external sites.
      </p>

      <h2>Changes to Terms</h2>
      <p>
        We reserve the right to modify these terms at any time. Continued use of the
        website constitutes acceptance of updated terms.
      </p>

      <h2>Contact</h2>
      <p>
        For questions regarding these terms, email us at{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary hover:underline">
          {CONTACT_EMAIL}
        </a>{" "}
        or visit our{" "}
        <a href="/contact" className="text-primary hover:underline">Contact page</a>.
      </p>
    </div>
  </>
);

export default TermsOfService;
