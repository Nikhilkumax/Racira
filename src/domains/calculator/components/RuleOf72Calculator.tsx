"use client";

import NumericCalculator, { number } from "./ui/NumericCalculator";

export function calculateDoubling(mode: string, input: number) {
  if ((mode !== "rate" && mode !== "years") || !Number.isFinite(input) || input < 0.05 || input > 1000) return null;
  const exact = mode === "rate" ? Math.LN2 / Math.log1p(input / 100) : Math.expm1(Math.LN2 / input) * 100;
  return { rule72: 72 / input, rule70: 70 / input, rule693: 69.3 / input, exact };
}

export default function RuleOf72Calculator() {
  return <NumericCalculator slug="rule-of-72-calculator"
    modes={[{ id: "rate", label: "Years needed to double" }, { id: "years", label: "Rate needed to double" }]}
    fields={[
      { id: "rate", label: "Effective annual growth rate (%)", initial: 8, modes: ["rate"] },
      { id: "years", label: "Years to double", initial: 9, modes: ["years"] },
    ]}
    error="Use a positive rate or target time from 0.05 to 1,000. At a zero or negative rate a positive balance cannot double."
    evaluate={({ rate, years }, mode) => {
      const result = calculateDoubling(mode, mode === "rate" ? rate : years);
      if (!result) return null;
      const units = mode === "rate" ? " years" : "%";
      const display = (value: number) => `${number(value, 3)}${units}`;
      return { label: "Rule of 72 estimate", value: display(result.rule72), details: [
        ["Exact with annual compounding", display(result.exact)], ["Rule of 70", display(result.rule70)],
        ["Rule of 69.3", display(result.rule693)], ["Relative error of Rule of 72", `${number((result.rule72 / result.exact - 1) * 100, 2)}%`],
      ] };
    }}
  />;
}
