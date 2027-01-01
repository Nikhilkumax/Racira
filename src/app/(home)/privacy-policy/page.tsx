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
    <div className="racira-page-container py-12 prose-finance">
      <h1 className="text-4xl font-extrabold mb-8 text-foreground">Privacy Policy</h1>

      <p>Last updated January 1, 2027</p>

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
        Public Developer tools process pasted text and locally selected text files
        in your browser. Text uploads require valid UTF-8; unsupported byte
        encodings are rejected rather than replaced silently. They do not add that input to the page URL or submit it
        to a conversion server. This claim concerns tool input, not ordinary page
        asset requests. Reset and Clear input do not erase clipboard copies,
        downloads or all option fields, such as a secret-key option.
      </p>
      <p>
        Writing tools process the text you enter in your browser. The editor,
        sprint timer, goal tracker, meeting notes and reference list can save drafts
        or fields in your browser profile. Clear site data to remove the saved values.
        Clipboard copies and files you export are handled separately by your browser or device.
      </p>
      <p>
        Some other site features require network activity. The Finance contact form
        is described below. Voice model downloads are another example:
      </p>
      <ul>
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
        Racira's own analytics helpers currently do not send events to an external
        analytics service. Browsing still involves requests to our hosting provider,
        static asset providers and, where configured, Google's AdSense integration.
        Those requests can include your IP address, requested URL and browser headers.
      </p>
      <p>
        Our tools store preferences and working state
        locally on your device using your browser&apos;s <code>localStorage</code>,{" "}
        <code>sessionStorage</code>, <code>IndexedDB</code>, or Origin Private File System
        (OPFS) &mdash; including dark/light theme choices (<code>rc-theme</code>,{" "}
        <code>racira-theme</code>), recently used colors (<code>racira-recent</code>),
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

      <h2 id="advertising">4. Advertising</h2>
      <p>
        Racira integrates Google AdSense for site verification and advertising.
        Google's advertising script loads only on eligible public pages when the
        certified Google consent integration has been enabled and its consent
        callback permits advertising. Without that configuration, advertising stays disabled.
        The absence of a visible ad does not mean all ad-related requests are disabled.
        When advertising is enabled, Google and participating vendors may use cookies to serve ads based on prior visits to this
        website and other websites. Google&apos;s use of advertising cookies enables it and
        its partners to serve ads to you based on your visits to this site and/or other
        sites on the Internet.
      </p>
      <p>
        When enabled, Google's certified consent message covers the EEA, UK and
        Switzerland. Consent Mode v2 sets ad storage, analytics storage,
        ad user data and ad personalization to denied by default in the EEA,
        UK and Switzerland, and to granted by default in other regions.
        Google's configured consent message updates these signals from your
        choices where it applies. The message provider
        receives ordinary request information such as your IP address to determine
        which message applies. Advertising scripts and the consent message do not
        load on legal, unavailable or error pages. Changing browser cookie settings or clearing site data can
        affect stored preferences. Google's privacy information explains its use of
        partner-site data:{" "}
        <a href="https://policies.google.com/technologies/partner-sites" className="text-primary hover:underline">How Google uses information from sites that use its services</a>.
      </p>
      <p>
        You may opt out of personalized advertising by visiting Google&apos;s Ads Settings at{" "}
        <a href="https://www.google.com/settings/ads" className="text-primary hover:underline">https://www.google.com/settings/ads</a>{" "}
        or the Digital Advertising Alliance opt-out page at{" "}
        <a href="https://www.aboutads.info/choices" className="text-primary hover:underline">https://www.aboutads.info/choices</a>.
        When the consent integration is enabled, use the &quot;Privacy and cookie settings&quot;
        link in the footer to reopen Google&apos;s consent message. On legal pages,
        this opens the consent message on a separate homepage visit. You can also
        restrict cookies in your browser or clear stored preferences there. Opting out of
        personalization and restricting cookie storage are separate choices.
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
          fonts loaded by the typography tools that preview the catalog. Google receives ordinary
          request information, such as your IP address and browser headers. These pages request
          fixed font families and styles. Sample text, file names and font files you enter or
          select stay on your device. The Google Fonts CSS Generator creates links as text.
          A site that uses the generated link contacts Google. Typography search terms are processed locally and excluded from search analytics.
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
