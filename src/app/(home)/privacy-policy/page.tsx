import { Metadata } from "next";
import Breadcrumb from "@/components/Breadcrumb";
import { CONTACT_EMAIL } from "@/lib/site/operator";

export const metadata: Metadata = {
  title: "Privacy Policy — Racira",
  description: "How Racira handles your data, cookies, and third-party advertising.",
  alternates: {
    canonical: "/privacy-policy",
  },
};

const PrivacyPolicy = () => (
  <>
    <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]} />
    <div className="racira-page-container py-12 prose-finance max-w-4xl">
      <h1 className="text-4xl font-extrabold mb-8 text-foreground">Privacy Policy</h1>

      <p>Last updated: December 5, 2026</p>

      <p>
        At Racira, we take your privacy seriously. This policy describes what data is
        processed when you use our website and tools across our public categories
        (calculators, PDF, audio, color, typography, writing, CAD, developer utilities,
        and voice synthesis).
      </p>

      <h2>1. Data Collection and Local Processing</h2>
      <p>
        Racira does not require an account, and we do not ask for your name or email
        to use our tools. The large majority of tools process your inputs locally in your
        browser on your device without uploading or storing them on our servers.
      </p>
      <p>
        A small number of features or routes make network requests outside pure
        local-only processing:
      </p>
      <ul>
        <li>
          <strong>PDF cryptographic timestamping (<code>/api/timestamp</code> &rarr; FreeTSA):</strong>{" "}
          Our server-side proxy route accepts an RFC 3161 Time Stamp Query containing a
          SHA-256 hash of a file (not the file contents) and forwards it to{" "}
          <code>freetsa.org</code> to avoid browser CORS blocks; the standalone TSA
          timestamp tool is currently marked coming soon, while the live Add Timestamp
          tool edits PDF metadata locally in your browser.
        </li>
        <li>
          <strong>Certificate authority lookups (<code>/api/ca-chain</code>):</strong>{" "}
          A server-side proxy route fetches public CA certificate or CRL files over HTTPS
          from an allowlist of Certificate Authorities (DigiCert, Sectigo/USERTrust/InCommon,
          Entrust, Microsoft, and GlobalSign) with no user document sent; this route is
          present for PDF signature validation and is not currently called by active
          public PDF tools.
        </li>
        <li>
          <strong>Admin SEO scraping routes (<code>/api/seo/sieve/*</code>):</strong>{" "}
          Protected by admin authentication and inaccessible to regular visitors, these
          server routes forward admin-initiated scraping jobs to{" "}
          <code>scrape.usesieve.com</code> and save job metadata in Supabase.
        </li>
        <li>
          <strong>Subresource Integrity Generator (<code>/developers/subresource-integrity-generator</code>):</strong>{" "}
          When you enter a resource URL, your browser fetches that URL directly from the
          host you specify in order to compute its SHA hash locally.
        </li>
        <li>
          <strong>WebSocket Tester (<code>/developers/websocket-tester</code>):</strong>{" "}
          When you connect, your browser opens a direct WebSocket connection to the{" "}
          <code>ws://</code> or <code>wss://</code> server URL you enter (pre-filled with{" "}
          <code>wss://echo.websocket.org</code>) and exchanges only the messages you send.
        </li>
        <li>
          <strong>Badge Generator (<code>/developers/badge-generator</code>):</strong>{" "}
          Your browser requests a badge SVG image directly from <code>img.shields.io</code>{" "}
          using the label, status text, and color embedded in the image URL path.
        </li>
        <li>
          <strong>Voice Synthesis (<code>/voice</code>):</strong> Your browser downloads
          neural voice model files directly from <code>huggingface.co</code> on demand and
          caches them locally so that your entered text is synthesized in your browser and
          never sent to Hugging Face or our servers.
        </li>
      </ul>

      <h2>2. Racira Finance</h2>
      <p>
        Racira Finance (racira.com/finance) is an editorial section of Racira with its own
        Privacy Policy. Unlike our browser-based tools, the Finance contact form stores the
        name, email address, subject and message you submit so that our editorial team can
        reply. Please see the Racira Finance Privacy Policy for how that information is
        used, how long it is kept and how to ask for deletion.
      </p>

      <h2>3. Cookies, Browser Storage, and Analytics</h2>
      <p>
        Racira currently runs no analytics, advertising trackers, tracking pixels, session
        recording, or browser fingerprinting scripts. This section will be updated if
        analytics or advertising trackers are enabled in the future.
      </p>
      <p>
        Rather than setting tracking cookies, our tools store preferences and working state
        locally on your device using your browser&apos;s <code>localStorage</code>,{" "}
        <code>sessionStorage</code>, <code>IndexedDB</code>, or Origin Private File System
        (OPFS) &mdash; including dark/light theme choices (<code>rc-theme</code>,{" "}
        <code>racira-theme</code>), recently used color tools (<code>racira-recent</code>),
        scale calculator inputs (<code>sessionStorage</code>), writing editor drafts, PDF
        viewer preferences and shortcuts (<code>pdfjs.preferences</code>,{" "}
        <code>fullWidthMode</code>), custom WASM provider settings, cached PDF fallback
        fonts (<code>IndexedDB</code>), and downloaded Piper voice models (OPFS). This
        local browser data stays on your device and is cleared when you clear site data in
        your browser (or when you close the tab for <code>sessionStorage</code>).
      </p>
      <p>
        The only cookies set by Racira&apos;s own code are an optional UI sidebar state
        preference cookie (<code>sidebar:state</code>, only if a collapsible sidebar
        component is used) and authentication/session cookies (<code>racira_admin</code>{" "}
        and Supabase session cookies) used strictly to protect the site&apos;s own
        administration area.
      </p>

      <h2>4. Advertising</h2>
      <p>
        Ad scripts are currently disabled in our site configuration and no ad trackers are
        active. If ads are enabled in the future, we may display advertisements on our
        website, including ads served by Google AdSense. Third-party vendors, including
        Google, use cookies to serve ads based on a user&apos;s prior visits to this
        website and other websites. Google&apos;s use of advertising cookies enables it and
        its partners to serve ads to you based on your visits to this site and/or other
        sites on the Internet.
      </p>
      <p>
        You may opt out of personalized advertising by visiting Google&apos;s Ads Settings at{" "}
        <a href="https://www.google.com/settings/ads" className="text-primary hover:underline">https://www.google.com/settings/ads</a>{" "}
        or the opt-out page of the Network Advertising Initiative at{" "}
        <a href="https://www.aboutads.info/choices" className="text-primary hover:underline">https://www.aboutads.info/choices</a>.
        You can also control cookies through your browser settings.
      </p>

      <h2>5. Third-Party Assets and Services</h2>
      <p>
        To deliver icons, stylesheets, web fonts, PDF workers, and client-side WebAssembly
        modules, your browser loads static assets directly from the following third-party
        hosts when you visit the relevant pages:
      </p>
      <ul>
        <li>
          <code>cdn.jsdelivr.net</code> &mdash; site icon font CSS and on-demand PDF/OCR/voice
          WebAssembly and font packages (PyMuPDF, Ghostscript, CoherentPDF, EmbedPDF fonts,
          Tesseract.js, and Piper phonemizer WASM).
        </li>
        <li>
          <code>cdnjs.cloudflare.com</code> &mdash; PDF.js Web Worker scripts and ONNX
          Runtime assets for <code>/voice</code>.
        </li>
        <li>
          <code>fonts.googleapis.com</code> and <code>fonts.gstatic.com</code> &mdash; web
          fonts loaded by the typography preview tools.
        </li>
        <li>
          <code>huggingface.co</code> &mdash; Piper neural voice models downloaded on demand
          in <code>/voice</code>.
        </li>
        <li>
          <code>rawcdn.githack.com</code> &mdash; fallback Noto fonts loaded by PDF tools when
          handling non-Latin text.
        </li>
        <li>
          <code>unpkg.com</code> &mdash; Phosphor icon stylesheet inside the PDF editor
          viewer.
        </li>
        <li>
          <code>img.shields.io</code> &mdash; badge SVGs requested by the developer Badge
          Generator tool.
        </li>
      </ul>
      <p>
        As with any hosted resource on the web, these providers may receive your IP address,
        requested URL, and standard browser headers when your browser downloads an asset.
        Our website may also contain links to other websites, which have their own privacy
        policies; we are not responsible for the content or practices of external sites.
      </p>

      <h2>6. Children</h2>
      <p>
        Racira is not directed at children under 13, and we do not knowingly collect personal
        information from children under 13. If you believe a child has sent us personal
        information by email, please contact us at{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary hover:underline">
          {CONTACT_EMAIL}
        </a>{" "}
        so we can delete it.
      </p>

      <h2>7. Data Retention</h2>
      <p>
        We keep no tool inputs or uploaded files on our servers. If you email us directly at{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary hover:underline">
          {CONTACT_EMAIL}
        </a>
        , we retain your message only as long as needed to read and reply to it. Local data
        stored in your browser (<code>localStorage</code>, <code>sessionStorage</code>,{" "}
        <code>IndexedDB</code>, or OPFS) remains on your device until you clear your browser
        site data or close your tab (for <code>sessionStorage</code>).
      </p>

      <h2>8. Your Rights</h2>
      <p>
        You may email us at{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary hover:underline">
          {CONTACT_EMAIL}
        </a>{" "}
        at any time to ask about any personal data we hold (such as direct email
        correspondence) or to request access, correction, or deletion. Depending on where
        you live, you may also have statutory rights under privacy laws such as the GDPR
        or CCPA.
      </p>

      <h2>9. Changes to This Policy</h2>
      <p>
        We may update our Privacy Policy from time to time. Any changes will be posted on
        this page with an updated &quot;Last updated&quot; date.
      </p>

      <h2>10. Contact</h2>
      <p>
        If you have questions about this policy, email us at{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary hover:underline">
          {CONTACT_EMAIL}
        </a>{" "}
        or visit our{" "}
        <a href="/contact" className="text-primary hover:underline">Contact page</a>.
      </p>
    </div>
  </>
);

export default PrivacyPolicy;
