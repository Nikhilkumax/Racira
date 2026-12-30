import { Metadata } from "next";
import Breadcrumb from "@/components/Breadcrumb";
import { CONTACT_EMAIL } from "@/lib/site/operator";

export const metadata: Metadata = {
  title: "Contact Us — Racira",
  description: "Contact Racira's operator to report a tool error, ask about privacy or suggest an improvement; include a safe reproducible example.",
  alternates: {
    canonical: "/contact",
  },
};

const Contact = () => (
  <>
    <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Contact" }]} />
    <div className="racira-page-container py-12">
      <h1 className="text-4xl font-extrabold mb-4">Contact Us</h1>
      <p className="text-lg text-muted-foreground mb-8">
        We'd love to hear from you. Whether you have a question about one of our tools,
        want to report a bug, or have a suggestion for a new tool, our team is ready to
        help.
      </p>

      <div className="card-calculator max-w-xl">
        <h2 className="text-xl font-bold mb-4">Get in Touch</h2>
        <div className="space-y-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-1 uppercase tracking-wider">Email</p>
            <p className="text-lg font-semibold text-foreground">
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary hover:underline">
                {CONTACT_EMAIL}
              </a>
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-1 uppercase tracking-wider">Report an error in a tool</p>
            <p className="text-sm text-muted-foreground">
              Notice an unexpected result or broken control? Email the tool URL,
              expected and actual results, browser version and a small synthetic example to{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary hover:underline">
                {CONTACT_EMAIL}
              </a>
              .
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-1 uppercase tracking-wider">Response Time</p>
            <p className="text-lg font-semibold text-foreground">We aim to reply within 24–48 hours; timing is not guaranteed.</p>
          </div>
        </div>
      </div>
    </div>
  </>
);

export default Contact;
