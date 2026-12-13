import { NextRequest } from "next/server";
import { middleware, _setManifestForTesting, _setAliasesForTesting } from "@/middleware";
import { CALCULATOR_STUB_SLUGS } from "@/lib/tools/calculatorStubSlugs";
import { isAdEligible, isHeldBack } from "@/lib/tools/indexability";
import { sitemapSources } from "@/lib/sitemap/sitemapSources";
import { generateMetadata as generateCalculatorMetadata } from "@/app/calculator/[slug]/page";

interface TestCase {
  name: string;
  url: string;
  expectedStatus: number;
  expectedHeaders?: Record<string, string>;
  setup?: () => void;
  teardown?: () => void;
}

const BASE = "https://racira.com";

async function runTests() {
  console.log("=== RUNNING 410 MIDDLEWARE TESTS ===\n");

  const stubSlug = CALCULATOR_STUB_SLUGS[0] || "1031-exchange-calculator";

  const testCases: TestCase[] = [
    // 1. Live tool passes through (200 / next)
    {
      name: "1. Live tool passes through",
      url: `${BASE}/calculator/mortgage-calculator`,
      expectedStatus: 200,
    },
    // 2. Soon tool -> 410
    {
      name: "2. Soon tool -> 410",
      url: `${BASE}/calculator/definitely-unbuilt-soon-calculator`,
      expectedStatus: 410,
      expectedHeaders: {
        "x-robots-tag": "noindex, nofollow",
        "content-type": "text/html; charset=utf-8",
        "cache-control": "public, max-age=0, s-maxage=3600",
      },
    },
    // 3. Slug live in one domain but not in another -> 410 only in the other
    {
      name: "3a. Slug live in writing domain passes in writing",
      url: `${BASE}/writing/distraction-free-writing-editor`,
      expectedStatus: 200,
    },
    {
      name: "3b. Same writing slug requested on calculator domain -> 410",
      url: `${BASE}/calculator/distraction-free-writing-editor`,
      expectedStatus: 410,
    },
    // 4. Slug with parentheses, percent-encoded, passes when live
    {
      name: "4a. Slug with unencoded parentheses passes when live",
      url: `${BASE}/calculator/83(b)-election-tax-calculator`,
      expectedStatus: 200,
    },
    {
      name: "4b. Slug with percent-encoded parentheses passes when live",
      url: `${BASE}/calculator/83%28b%29-election-tax-calculator`,
      expectedStatus: 200,
    },
    // 5. Calculator category and subcategory with live tools pass
    {
      name: "5a. Calculator category with live tools passes",
      url: `${BASE}/calculator/finance`,
      expectedStatus: 200,
    },
    {
      name: "5b. Calculator subcategory with live tools passes",
      url: `${BASE}/calculator/loans-and-mortgages`,
      expectedStatus: 200,
    },
    // 6. Subcategory with 0 live tools -> 410
    {
      name: "6. Subcategory with 0 live tools -> 410",
      url: `${BASE}/calculator/empty-nonexistent-subcategory`,
      expectedStatus: 410,
    },
    {
      name: "6b. Genuinely empty 0-live-tool subcategory (retirement-and-pension) -> 410",
      url: `${BASE}/calculator/retirement-and-pension`,
      expectedStatus: 410,
    },
    // 7. Calculator stub slug -> 410
    {
      name: `7. Calculator stub slug (${stubSlug}) -> 410`,
      url: `${BASE}/calculator/${stubSlug}`,
      expectedStatus: 410,
    },
    // 8. Hidden empty roots -> 410
    {
      name: "8a. Hidden empty root /animator -> 410",
      url: `${BASE}/animator`,
      expectedStatus: 410,
    },
    {
      name: "8b. Hidden empty root /image -> 410",
      url: `${BASE}/image`,
      expectedStatus: 410,
    },
    {
      name: "8c. Hidden empty root /productivity -> 410",
      url: `${BASE}/productivity`,
      expectedStatus: 410,
    },
    {
      name: "8d. Hidden empty root /video -> 410",
      url: `${BASE}/video`,
      expectedStatus: 410,
    },
    {
      name: "8e. Hidden domain tool route /video/some-tool -> 410",
      url: `${BASE}/video/some-video-tool`,
      expectedStatus: 410,
    },
    // 9. /voice and /finance pass
    {
      name: "9a. /voice passes through",
      url: `${BASE}/voice`,
      expectedStatus: 200,
    },
    {
      name: "9b. /finance passes through",
      url: `${BASE}/finance`,
      expectedStatus: 200,
    },
    {
      name: "9c. /finance/blog/sample-post passes through",
      url: `${BASE}/finance/blog/sample-post`,
      expectedStatus: 200,
    },
    // 10. /finance/admin runs existing Supabase logic (redirects to login)
    {
      name: "10. /finance/admin/posts redirects to login (existing SSR logic)",
      url: `${BASE}/finance/admin/posts`,
      expectedStatus: 307,
    },
    // 11. Unknown domain passes through
    {
      name: "11. Unknown domain passes through",
      url: `${BASE}/unregistered-domain/some-tool`,
      expectedStatus: 200,
    },
    // 12. Missing-manifest simulation passes through
    {
      name: "12. Missing-manifest simulation passes through (fail-open)",
      url: `${BASE}/calculator/definitely-unbuilt-soon-calculator`,
      expectedStatus: 200,
      setup: () => _setManifestForTesting(null),
      teardown: () => _setManifestForTesting(undefined),
    },
    // 13. Trailing slash behaves the same
    {
      name: "13a. Live tool with trailing slash passes through",
      url: `${BASE}/calculator/mortgage-calculator/`,
      expectedStatus: 200,
    },
    {
      name: "13b. Soon tool with trailing slash -> 410",
      url: `${BASE}/calculator/definitely-unbuilt-soon-calculator/`,
      expectedStatus: 410,
    },
    // 14. Six formerly-aliased slugs now return 200 (live tools)
    {
      name: "14-A. investment-calculator is now live (200)",
      url: `${BASE}/calculator/investment-calculator`,
      expectedStatus: 200,
    },
    {
      name: "14-B. dividend-reinvestment-drip-calculator is now live (200)",
      url: `${BASE}/calculator/dividend-reinvestment-drip-calculator`,
      expectedStatus: 200,
    },
    {
      name: "14-C. weighted-average-cost-of-capital-wacc-calculator is now live (200)",
      url: `${BASE}/calculator/weighted-average-cost-of-capital-wacc-calculator`,
      expectedStatus: 200,
    },
    {
      name: "14-D. 4-rule-retirement-portfolio-calculator is now live (200)",
      url: `${BASE}/calculator/4-rule-retirement-portfolio-calculator`,
      expectedStatus: 200,
    },
    {
      name: "14-E. discounted-cash-flow-dcf-calculator is now live (200)",
      url: `${BASE}/calculator/discounted-cash-flow-dcf-calculator`,
      expectedStatus: 200,
    },
    {
      name: "14-F. systematic-investment-plan-sip-calculator is now live (200)",
      url: `${BASE}/calculator/systematic-investment-plan-sip-calculator`,
      expectedStatus: 200,
    },
    // 14-G. alpha-calculator still redirects to alpha-investment-calculator
    {
      name: "14-G. alpha-calculator -> 301 to alpha-investment-calculator",
      url: `${BASE}/calculator/alpha-calculator`,
      expectedStatus: 301,
      expectedHeaders: { "location": "/calculator/alpha-investment-calculator" },
    },
    // 15. Classic alias slugs -> 301 redirect to canonical
    {
      name: "14a. Alias slug (k401-calculator) -> 301 redirect to canonical (401k-calculator)",
      url: `${BASE}/calculator/k401-calculator`,
      expectedStatus: 301,
      expectedHeaders: { "location": "/calculator/401k-calculator" },
    },
    {
      name: "14b. Alias slug with parentheses (eighty-three-belection-tax-calculator) -> 301 redirect to canonical",
      url: `${BASE}/calculator/eighty-three-belection-tax-calculator`,
      expectedStatus: 301,
      expectedHeaders: { "location": "/calculator/83(b)-election-tax-calculator" },
    },
    {
      name: "14c. Alias slug percent-encoded (eighty-three-belection-tax-calculator) -> 301 redirect",
      url: `${BASE}/calculator/eighty-three-belection-tax-calculator`,
      expectedStatus: 301,
    },
    {
      name: "14d. Alias slug with trailing slash (k401-calculator/) -> 301 to canonical",
      url: `${BASE}/calculator/k401-calculator/`,
      expectedStatus: 301,
      expectedHeaders: { "location": "/calculator/401k-calculator" },
    },
    {
      name: "14e. Canonical slug (401k-calculator) stays 200, not an alias itself",
      url: `${BASE}/calculator/401k-calculator`,
      expectedStatus: 200,
    },
    {
      name: "14f. Alias net-worth-tracker-calc -> 301 to net-worth-tracker",
      url: `${BASE}/calculator/net-worth-tracker-calc`,
      expectedStatus: 301,
      expectedHeaders: { "location": "/calculator/net-worth-tracker" },
    },
    {
      name: "14g. Alias cd-calculator-full -> 301 to cd-calculator",
      url: `${BASE}/calculator/cd-calculator-full`,
      expectedStatus: 301,
      expectedHeaders: { "location": "/calculator/cd-calculator" },
    },
    {
      name: "14h. Same alias slug in a non-calculator domain is unaffected (not 301, passes through or 410)",
      url: `${BASE}/developers/k401-calculator`,
      expectedStatus: 410, // k401-calculator doesn't exist in developers
    },
    {
      name: "14i. Alias cycling-calorie-calculator -> 301 to cycling-calories-calculator",
      url: `${BASE}/calculator/cycling-calorie-calculator`,
      expectedStatus: 301,
      expectedHeaders: { "location": "/calculator/cycling-calories-calculator" },
    },
    {
      name: "14j. Alias ip-subnet-calculator -> 301 to subnet-calculator",
      url: `${BASE}/calculator/ip-subnet-calculator`,
      expectedStatus: 301,
      expectedHeaders: { "location": "/calculator/subnet-calculator" },
    },
    // 16. Guide-tier hidden & holdback slugs
    {
      name: "15a. Guide-tier hidden calculator (0-60-mph-calculator) -> 410",
      url: `${BASE}/calculator/0-60-mph-calculator`,
      expectedStatus: 410,
      expectedHeaders: { "x-robots-tag": "noindex, nofollow" },
    },
    {
      name: "15b. Guide-tier held-back calculator (dough-hydration-percentage-calculator) -> 200",
      url: `${BASE}/calculator/dough-hydration-percentage-calculator`,
      expectedStatus: 200,
    },
  ];

  let passed = 0;
  let failed = 0;

  for (const tc of testCases) {
    if (tc.setup) tc.setup();

    const req = new NextRequest(tc.url);
    const res = await middleware(req);
    const status = res.status;

    if (tc.teardown) tc.teardown();

    let ok = status === tc.expectedStatus;

    if (ok && tc.expectedHeaders) {
      for (const [headerKey, headerVal] of Object.entries(tc.expectedHeaders)) {
        const val = res.headers.get(headerKey);
        if (!val || !val.toLowerCase().includes(headerVal.toLowerCase())) {
          ok = false;
          console.error(`  Header mismatch on ${tc.name}: expected ${headerKey} to contain "${headerVal}", got "${val}"`);
        }
      }
    }

    if (ok) {
      console.log(`  PASS: [${status}] ${tc.name}`);
      passed++;
    } else {
      console.error(`  FAIL: ${tc.name} — expected ${tc.expectedStatus}, got ${status}`);
      failed++;
    }
  }

  // Verify held-back calculator metadata (robots noindex, follow), ad ineligibility, and sitemap exclusion
  const heldSlug = "dough-hydration-percentage-calculator";
  const hiddenSlug = "0-60-mph-calculator";
  const heldMeta = await generateCalculatorMetadata({ params: Promise.resolve({ slug: heldSlug }) });
  const heldRobots = heldMeta.robots as { index?: boolean; follow?: boolean } | undefined;
  const calcSource = sitemapSources.find((s) => s.key === "calculators");
  const allCalcSitemapLocs = new Set<string>(
    calcSource ? calcSource.getCategorySlugs().flatMap((c) => calcSource.getEntriesForCategory(c).map((e) => e.loc)) : []
  );

  const extraChecks = [
    {
      name: `16a. ${heldSlug} emits robots { index: false, follow: true }`,
      pass: isHeldBack("calculator", heldSlug) && heldRobots?.index === false && heldRobots?.follow === true,
    },
    {
      name: `16b. ${heldSlug} is absent from calculator sitemaps`,
      pass: calcSource !== undefined && !allCalcSitemapLocs.has(`${BASE}/calculator/${heldSlug}`),
    },
    {
      name: `16c. ${hiddenSlug} is absent from calculator sitemaps`,
      pass: calcSource !== undefined && !allCalcSitemapLocs.has(`${BASE}/calculator/${hiddenSlug}`),
    },
    {
      name: `16d. ${heldSlug} isAdEligible === false`,
      pass: isAdEligible({ slug: heldSlug, status: "live" }, "calculator") === false,
    },
  ];
  for (const chk of extraChecks) {
    if (chk.pass) {
      console.log(`  PASS: ${chk.name}`);
      passed++;
    } else {
      console.error(`  FAIL: ${chk.name}`);
      failed++;
    }
  }

  console.log(`\n=== TEST SUMMARY: ${passed} passed, ${failed} failed ===\n`);

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error("Test execution error:", err);
  process.exit(1);
});
