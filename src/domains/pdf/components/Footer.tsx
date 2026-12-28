import Link from "next/link";
import { isPdfAllowed } from "@/domains/pdf/allowlist";
import { PDF_SITE } from "@/domains/pdf/site";
import { copyrightLine } from "@/lib/site-identity";

const Footer = () => {
  return (
    <footer className="border-t border-border bg-card mt-16">
      <div className="container py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <Link href="/" className="text-lg font-bold tracking-tight">
              <span className="text-primary">Racira</span>{" "}
              <span className="text-foreground">PDF</span>
            </Link>
            <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
              Fast, free and professional PDF tools for everyone.
            </p>
          </div>

          {/* Popular Tools */}
          <div>
            <h4 className="font-semibold text-foreground mb-3 text-sm">Popular Tools</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {["extract-pages", "split-every-n", "image-to-pdf", "pdf-to-text"]
                .filter(isPdfAllowed)
                .map((slug) => (
                <li key={slug}>
                  <Link href={`/pdf/${slug}`} className="hover:text-foreground transition-colors capitalize">
                    {slug.replace(/-/g, " ")}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* More Tools */}
          <div>
            <h4 className="font-semibold text-foreground mb-3 text-sm">More Tools</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {["add-watermark", "add-page-numbers", "view-metadata", "flatten-forms"]
                .filter(isPdfAllowed)
                .map((slug) => (
                <li key={slug}>
                  <Link href={`/pdf/${slug}`} className="hover:text-foreground transition-colors capitalize">
                    {slug.replace(/-/g, " ")}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-semibold text-foreground mb-3 text-sm">Legal</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {[
                { label: "Privacy Policy", href: "/privacy-policy" },
                { label: "Terms of Service", href: "/terms-of-service" },
                { label: "Disclaimer", href: "/disclaimer" },
                { label: "About Us", href: "/about" },
                { label: "Contact", href: "/contact" },
              ].map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="hover:text-foreground transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-border text-center text-xs text-muted-foreground">
          {copyrightLine(PDF_SITE)}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
