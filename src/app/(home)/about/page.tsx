import Breadcrumb from "@/components/Breadcrumb";
import PopularCalculators from "@/components/PopularCalculators.server";
import {
  CONTACT_EMAIL,
  OPERATOR_COUNTRY,
  OPERATOR_NAME,
  SITE_NAME,
} from "@/lib/site/operator";

import { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us — Racira",
  description: "Meet Racira's operator, learn how its browser tools process input, and find privacy details and a way to report errors.",
  alternates: {
    canonical: "/about",
  },
};

const About = () => (
  <>
    <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "About" }]} />
    <div className="racira-page-container py-8">
      <h1 className="text-3xl font-extrabold mb-6">About {SITE_NAME}</h1>
      <div className="prose-finance max-w-[70ch]">
        <h2>Who runs {SITE_NAME}</h2>
        <p>
          {`${SITE_NAME} is operated by ${OPERATOR_NAME}, based in ${OPERATOR_COUNTRY}.`}{" "}
          You can reach the operator at{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary hover:underline">
            {CONTACT_EMAIL}
          </a>
          .
        </p>

        <h2>How our tools are built and checked</h2>
        <p>
          Public Developer utilities on {SITE_NAME} process tool input in your browser
          without a login. This is not a claim that every part of the website is
          offline: pages load hosted assets, and the Finance contact form submits
          the information you choose to send. See our{" "}
          <a href="/privacy-policy" className="text-primary hover:underline">Privacy Policy</a>{" "}
          for network, storage and advertising disclosures. If you spot a bug or tool error, please
          report it to{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary hover:underline">
            {CONTACT_EMAIL}
          </a>{" "}
          so it can be reviewed and fixed.
        </p>

        <h2>Our Mission</h2>
        <p>
          Racira is a unified platform of browser-based tools built around a simple idea:
          the everyday tools you need should be fast, free, and private. Instead of
          downloading software or juggling a dozen single-purpose websites, everything
          lives in one place and runs right in your browser.
        </p>

        <h2>What We Offer</h2>
        <p>
          Racira spans multiple focused tool ecosystems — calculators for finance, health, math,
          and everyday life; PDF utilities; color and typography tools; voice synthesis;
          developer utilities; writing tools; and CAD drafting helpers. Available tools
          and supported features are described on their public category and tool pages.
        </p>

        <h2>Our Commitment to Accuracy and Quality</h2>
        <p>
          We care about correctness. Our calculators use standard, industry-recognized
          formulas, and we test our tools to keep them reliable. That said, we want to be
          transparent: calculated projections depend on their assumptions, while exact
          encoders, formatters and parsers have their own supported syntax and limits.
          Tool output is not professional advice; verify it for your intended use.
        </p>

        <h2>Privacy First</h2>
        <p>
          Local input processing helps avoid unnecessary uploads. It does not prevent
          ordinary page requests, third-party assets, clipboard retention or files you
          download. Contact messages and any features with network activity are covered
          separately in the Privacy Policy. Avoid using real credentials in test examples.
        </p>

        <h2>Long-Term Vision</h2>
        <p>
          We are committed to growing Racira into a comprehensive resource — adding new
          categories, refining existing tools, and keeping everything fast, free, and
          private.
        </p>
      </div>
      <PopularCalculators />
    </div>
  </>
);

export default About;
