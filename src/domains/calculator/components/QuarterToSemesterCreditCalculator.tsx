"use client";

import NumericCalculator, { number, percent } from "./ui/NumericCalculator";
import { sumBalances } from "../lib/balance-sheet-ratios";

export function convertAcademicCredits(mode: string, credits: number, existingSemester: number, requiredSemester: number) {
  if (!["quarter", "semester"].includes(mode) || sumBalances([credits, existingSemester, requiredSemester]) === null) return null;
  const converted = credits * (mode === "quarter" ? 2 / 3 : 3 / 2);
  const semesterTotal = existingSemester + (mode === "quarter" ? converted : credits);
  return { converted, semesterTotal, remaining: requiredSemester > 0 ? Math.max(0, requiredSemester - semesterTotal) : null,
    progress: requiredSemester > 0 ? semesterTotal / requiredSemester * 100 : null };
}

export default function QuarterToSemesterCreditCalculator() {
  return <NumericCalculator slug="quarter-to-semester-credit-conversion-calculator"
    modes={[{ id: "quarter", label: "Quarter to semester credits" }, { id: "semester", label: "Semester to quarter credits" }]}
    fields={[
      { id: "credits", label: "Credits to convert (in the selected starting system)", initial: 45 },
      { id: "existing", label: "Other semester credits to include in your total", initial: 0 },
      { id: "target", label: "Semester-credit target (0 to omit)", initial: 120 },
    ]}
    error="Enter non-negative credits and a non-negative semester-credit target."
    evaluate={({ credits, existing, target }, mode) => {
      const r = convertAcademicCredits(mode, credits, existing, target);
      return r && { label: mode === "quarter" ? "Converted semester credits" : "Converted quarter credits", value: number(r.converted, 6),
        details: [["Combined total in semester credits", number(r.semesterTotal, 6)],
          ["Remaining to the entered semester target", r.remaining === null ? "No target entered" : number(r.remaining, 6)],
          ["Credits as a share of entered target", r.progress === null ? "No target entered" : percent(r.progress)]] };
    }}
  />;
}
