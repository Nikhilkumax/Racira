import Breadcrumb from "@/components/Breadcrumb";
import { CONTACT_EMAIL } from "@/lib/site/operator";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Disclaimer — Racira",
  description: "Understand Racira's tool-specific limits, the difference between exact conversions and estimates, and your responsibility to verify output.",
  alternates: {
    canonical: "/disclaimer",
  },
};

const Disclaimer = () => (
  <>
<Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Disclaimer" }]} />
    <div className="racira-page-container py-8 prose-finance">
      <h1 className="text-3xl font-extrabold mb-6 text-foreground">Disclaimer</h1>
      <p><strong>Last updated:</strong> December 30, 2026</p>

      <h2>General Information Only</h2>
      <p>The information provided by Racira is for general informational and educational purposes. Some calculators produce estimates or projections; encoders, parsers and formatters instead implement the specific transformations described on their pages. Their output can still be affected by unsupported input, implementation errors or destination-system behavior.</p>

      <h2>Developer output and credentials</h2>
      <p>Readable JSON, formatted SQL or a decoded token does not prove an application is correct or a credential is trusted. JWT decoding does not verify a signature; generated tokens and public demonstration keys are for testing. Review generated code, validate it in your project and apply your trusted backend's security checks before using output in production.</p>

      <h2>Not Financial Advice</h2>
      <p>Nothing on this website constitutes financial, investment, tax, legal, or other professional advice. You should not rely solely on our calculators to make financial decisions. Always consult with a qualified financial advisor, mortgage broker, or other appropriate professional before making significant financial commitments.</p>

      <h2>Not medical or health advice</h2>
      <p>The health, fitness, and medical calculators on this website are for informational purposes only and are not a substitute for a qualified clinician. They must not be used for diagnosis or dosing decisions. Always consult a qualified healthcare professional regarding any medical condition or treatment decision.</p>

      <h2>Not engineering or professional design advice</h2>
      <p>CAD and engineering calculation results on this website must be verified independently by a qualified professional before being used in construction, fabrication, or safety-critical work.</p>

      <h2>No Guarantee of Accuracy</h2>
      <p>While we make every effort to ensure our calculators produce accurate results, we do not warrant or guarantee the accuracy, reliability, or completeness of any information or calculations on this website. Actual loan payments, interest rates, investment returns, and other financial figures may differ significantly from our estimates.</p>

      <h2>Writing checks and formatted references</h2>
      <p>Review spelling and style suggestions in the context of your draft. Reading levels and times depend on the method shown by the tool. Citation formatting uses the fields you enter. Check source details against the original publication before using them in work you submit or publish.</p>

      <h2>No Liability</h2>
      <p>Verify the outputs you rely on. Any limitations described in the Terms of Service apply subject to mandatory rights under applicable law.</p>

      <h2>External Links</h2>
      <p>Our website may contain links to external websites. We do not endorse or take responsibility for the content, accuracy, or practices of any third-party websites.</p>

      <h2>Changes</h2>
      <p>We reserve the right to update this disclaimer at any time without notice. Please review this page periodically for changes.</p>

      <h2>Contact</h2>
      <p>
        If you have questions about this disclaimer, email us at{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary hover:underline">
          {CONTACT_EMAIL}
        </a>{" "}
        or visit our{" "}
        <a href="/contact" className="text-primary hover:underline">Contact page</a>.
      </p>
    </div>
  </>
);

export default Disclaimer;
