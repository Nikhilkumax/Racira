# Calculator Triage Decisions Summary

- **Total unique live calculators:** 1632
- **GSC Data (`gsc.csv`):** Missing (`audits/calculator/gsc.csv` not present). All `clicks` values are marked `NOT_TESTED`.
- **Retested (`RETEST` group):** All 10 month/time/date harness-failure pages were retested in a real Chromium browser with valid inputs and resolved to `KEEP` or `FIX` (0 remaining `RETEST`).

## Counts per Decision
| Decision | Count |
|---|---|
| KEEP | 1038 |
| FIX | 568 |
| DEMOTE CANDIDATE | 1 |
| DUPLICATE CANDIDATE | 25 |
| RETEST | 0 |

## Demote Candidates (1)
| Slug | URL | Reason | Evidence |
|---|---|---|---|
| `black-scholes-calculator` | `/calculator/black-scholes-calculator` | Confirmed tab freeze/timeout when stockPrice input is set to 0 in real Chromium browser | audit: zero=Tab froze / timeout >6s; real_browser: locator.fill("0") on #stockPrice timed out >3000ms |

## Duplicate Candidates (25)
| Slug | Keep | What Kept Page Lacks | Severity | Words |
|---|---|---|---|---|
| `elliptical-calorie-calculator` | `calories-burned-calculator` | elliptical-specific MET presets and 1,435-word editorial depth | none | 1435 |
| `yoga-calorie-calculator` | `calories-burned-calculator` | yoga-style MET presets and 1,418-word editorial depth | none | 1418 |
| `pilates-calorie-calculator` | `calories-burned-calculator` | pilates-style MET presets and 1,406-word editorial depth | none | 1406 |
| `circuit-training-calorie-calculator` | `calories-burned-calculator` | circuit-training MET presets and 1,451-word editorial depth | none | 1451 |
| `dancing-calorie-calculator` | `calories-burned-calculator` | dance-style MET presets and 1,334-word editorial depth | none | 1334 |
| `rock-climbing-calorie-calculator` | `calories-burned-calculator` | rock-climbing MET presets and 1,442-word editorial depth | none | 1442 |
| `rowing-calorie-calculator` | `calories-burned-calculator` | rowing intensity MET presets and 1,412-word editorial depth | none | 1412 |
| `jump-rope-calorie-calculator` | `calories-burned-calculator` | jump-rope cadence MET presets and 1,448-word editorial depth | none | 1448 |
| `boxing-calorie-calculator` | `calories-burned-calculator` | boxing intensity MET presets and 1,433-word editorial depth | none | 1433 |
| `martial-arts-calorie-calculator` | `calories-burned-calculator` | martial-arts style MET presets and 1,458-word editorial depth | none | 1458 |
| `weightlifting-session-calorie-calculator` | `calories-burned-calculator` | weightlifting intensity MET presets and 1,490-word editorial depth | none | 1490 |
| `crossfit-wod-calorie-calculator` | `calories-burned-calculator` | CrossFit WOD MET presets and 1,529-word editorial depth | none | 1529 |
| `hiit-calorie-burn-calculator` | `calories-burned-calculator` | HIIT intensity MET presets and 1,530-word editorial depth | none | 1530 |
| `mets-based-calorie-burn-calculator` | `calories-burned-calculator` | custom MET input, trajectory chart, and 1,270-word editorial depth (kept page has 322 words) | none | 1270 |
| `stair-climbing-calorie-calculator` | `calories-burned-calculator` | stair-climbing MET presets and 1,359-word editorial depth | none | 1359 |
| `hot-yoga-calorie-calculator` | `calories-burned-calculator` | hot-yoga sweat/water-loss estimate, style MET presets, and 1,453-word editorial depth | none | 1453 |
| `water-aerobics-calorie-calculator` | `calories-burned-calculator` | water-aerobics MET presets and 1,385-word editorial depth | none | 1385 |
| `sport-specific-calorie-calculator` | `calories-burned-calculator` | sport-specific MET presets and 1,421-word editorial depth | none | 1421 |
| `cycling-calories-calculator` | `calories-burned-calculator` | cycling speed/MET presets and 661-word editorial depth | none | 661 |
| `workout-calorie-calculator` | `calories-burned-calculator` | custom MET option and 644-word editorial depth | none | 644 |
| `swimming-calorie-calculator` | `calories-burned-calculator` | swimming stroke/pace presets, distance estimate, and 595-word editorial depth | none | 595 |
| `10-year-chd-risk-framingham-calculator` | `10-year-chd-risk-calculator` | minor editorial length (939 words vs 997) | none | 997 |
| `rank-correlation-spearman-calculator` | `spearman-rank-correlation-calculator` | nothing functional; kept page has identical Spearman formula and 687 words vs 637 | none | 637 |
| `cpc-calculator` | `cost-per-click-cpc-calculator` | nothing functional; kept page has none severity and 448 words vs 321 | medium | 321 |
| `daily-calorie-burn-per-pound-calculator` | `daily-calorie-burn-per-pound-of-body-weight` | recharts chart and 1,383-word editorial depth (kept page has 509 words and none severity) | medium | 1383 |
