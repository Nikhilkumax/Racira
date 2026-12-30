import Link from "next/link";

const LEGAL_LINKS = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms-of-service", label: "Terms of Service" },
  { href: "/disclaimer", label: "Disclaimer" },
];

/**
 * Minimal legal-links row used across domain footers so that
 * About/Contact/Privacy/Terms/Disclaimer are reachable from any page on the site.
 */
export function LegalLinks({ className = "", align = "center" }: { className?: string; align?: "start" | "center" }) {
  return (
    <nav
      aria-label="Legal"
      className={`flex flex-wrap items-center ${align === "start" ? "justify-start" : "justify-center"} gap-x-5 gap-y-2 text-xs text-muted-foreground ${className}`}
    >
      {LEGAL_LINKS.map((l, i) => (
        <span key={l.href} className="inline-flex items-center gap-x-5">
          {i > 0 && <span aria-hidden="true" className="opacity-40">·</span>}
          <Link href={l.href} className="hover:text-foreground transition-colors">
            {l.label}
          </Link>
        </span>
      ))}
    </nav>
  );
}
