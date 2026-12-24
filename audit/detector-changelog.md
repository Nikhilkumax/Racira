# Detector Changelog

## v1.2 (this session)
- C5 (Formula/method section): broadened heading patterns to catch "How X Works", "From First Principles", "Is Calculated/Determined/Computed", "The Math", "How X Functions/Operates". Previously missed legitimate formula/method headings.
- C6 (Worked example): added `suppose|assuming|imagine|walkthrough|scenario|case study|e.g.` patterns. Kept digit requirement.
- C7 (Tips/mistakes/edge-cases): broadened to catch `warning|levers|sizing|depth|efficiency|economy|economics|key insight|gotcha|trap|things to know|important|advice|guidance|recommend|should|shouldn't|common|mistake|pitfall|avoid`. Previously missed 93% of tips content in recall check.

- C5 (Formula/method section): added `how .* works` pattern so headings like "How the PMI Calculator Works" and "How Auto Loan Amortization Works" are detected. Previously only the literal `how it works` matched, causing PMI and auto-loan-calculator to incorrectly fail C5.
- C5 regex now: `/formula|how it works|how .* works|how is .* calculated|how .* is calculated|methodology|calculation method|the formula/i`
- C3 (unique FAQs): counted from `<details>/<summary>` and FAQ accordion buttons in `<main>`; unique by exact question text.
- C6 (worked example): heading/text matching `example|for instance|let's say|sample calculation|step-by-step example|e.g.|for example` AND containing a digit (`\d+`).
- C7 (tips/mistakes/edge-cases): heading matching `tip|mistake|edge case|common pitfall|what to avoid|things to consider|important note|do's and don'ts|pros and cons|limitation|watch out|be aware`.
- C9 (title keyword beyond template): title unique AND contains a word not in the stop-word set {calculator, free, online, tool, compute, estimate, calculate, the, and, a, an, of, for, with, to, in, on} with length > 2.
- C10 (internal links): unique `<a href="/calculator/X">` in `<main>` excluding self and shared PopularCalculators block (removed by heading filter).
- C11 (shared text): max Jaccard similarity of 3-word shingles of main content vs any other page, threshold < 0.20; plus FAQ overlap < 2 after normalizing tool names and numbers to placeholders. Excludes header/footer/nav/breadcrumb/PopularCalculators.

## v1.0 (baseline)
- Initial detector implementation as described in qa-rubric.json.
