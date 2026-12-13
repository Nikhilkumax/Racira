"use client";
import React, { useState } from "react";
import { RotateCcw, Printer, ChevronDown } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import AdPlaceholder from "@/components/AdPlaceholder";
import PopularCalculators from "@/components/PopularCalculators";
import { formulaFromDoughWeight, computeBreakdown, styleForHydration, toNum, type Breakdown } from "./bakersPercentLogic";
import { HYDRATION_STYLES, BAKERS_PERCENT_CONSTANTS_VERIFIED } from "./bakersPercentConstants";
import {
  fmt,
  fmtG,
  NumInput,
  SectionLabel,
  ModeToggle,
  DetailTable,
  StatStrip,
  GuideCard,
  MethodCard,
  ErrorNote,
} from "./bakersPercentInputs";

interface Inputs {
  mode: "fromTotal" | "fromLoaves";
  totalDoughG: string;
  loafCount: string;
  loafWeightG: string;
  hydrationPct: string;
  saltPct: string;
  yeastPct: string;
}

const DEFAULTS: Inputs = {
  mode: "fromLoaves",
  totalDoughG: "900",
  loafCount: "2",
  loafWeightG: "900",
  hydrationPct: "70",
  saltPct: "2",
  yeastPct: "1",
};

interface ScaleRow {
  factor: number;
  breakdown: Breakdown;
}

interface Result {
  targetDoughG: number;
  breakdown: Breakdown;
  waterMl: number;
  scale: ScaleRow[];
}

function calculate(i: Inputs): Result {
  const targetDoughG =
    i.mode === "fromTotal" ? toNum(i.totalDoughG) : toNum(i.loafCount) * toNum(i.loafWeightG);
  const hydration = toNum(i.hydrationPct);
  const salt = toNum(i.saltPct);
  const yeast = toNum(i.yeastPct);
  const breakdown = formulaFromDoughWeight(targetDoughG, hydration, salt, yeast);
  const scale = [0.5, 1, 2, 3].map((factor) => ({
    factor,
    breakdown: computeBreakdown({
      flourG: breakdown.flourG * factor,
      hydrationPct: hydration,
      saltPct: salt,
      yeastPct: yeast,
    }),
  }));
  return { targetDoughG, breakdown, waterMl: breakdown.waterG, scale };
}

const kg = (n: number) => (n >= 1000 ? `${fmt(n / 1000, 2)} kg` : fmtG(n));

const FlourWeightCalculator = () => {
  const [inputs, setInputs] = useState<Inputs>(DEFAULTS);
  const [result, setResult] = useState<Result>(() => calculate(DEFAULTS));
  const [showAdvanced, setShowAdvanced] = useState(false);
  const set = (k: keyof Inputs) => (v: string) => setInputs((prev) => ({ ...prev, [k]: v }));

  const totalInput = toNum(inputs.totalDoughG);
  const loaves = toNum(inputs.loafCount);
  const loafWeight = toNum(inputs.loafWeightG);
  const hydration = toNum(inputs.hydrationPct);
  const tooBig = (inputs.mode === "fromTotal" ? totalInput : loaves * loafWeight) > 500000;
  const hasErrors =
    hydration <= 0 ||
    (inputs.mode === "fromTotal" ? totalInput <= 0 : loaves <= 0 || loafWeight <= 0) ||
    tooBig;

  const handleCalculate = () => {
    if (!hasErrors) setResult(calculate(inputs));
  };
  const reset = () => {
    setInputs(DEFAULTS);
    setResult(calculate(DEFAULTS));
    setShowAdvanced(false);
  };
  const handlePrint = () => window.print();

  const b = result.breakdown;
  const style = styleForHydration(result.breakdown.hydrationPct);

  const rows = [
    { label: "Flour (100%)", value: kg(b.flourG), highlight: true },
    { label: `Water (${fmt(b.hydrationPct, 1)}%)`, value: `${kg(b.waterG)} · ${fmt(result.waterMl, 0)} ml` },
    { label: `Salt (${fmt(b.saltPct, 2)}%)`, value: fmtG(b.saltG) },
    { label: `Yeast (${fmt(b.yeastPct, 2)}%)`, value: fmtG(b.yeastG) },
    { label: "Total dough", value: kg(result.targetDoughG), total: true },
  ];

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Calculators", href: "/calculator" },
          { label: "Everyday Life", href: "/calculator#everyday-life" },
          { label: "Flour Weight Calculator" },
        ]}
      />
      <div className="racira-page-container py-4">
        <h1 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight text-foreground">Flour Weight Calculator</h1>

        <div className="grid grid-cols-1 lg:grid-cols-[460px_1fr] gap-6 items-start max-w-[1180px]">
          <div className="card-calculator flex flex-col gap-4 !p-4 shadow-sm border border-border bg-card">
            <SectionLabel>How do you know the batch size?</SectionLabel>
            <ModeToggle
              value={inputs.mode}
              onChange={set("mode")}
              options={[
                { value: "fromLoaves", label: "By loaves" },
                { value: "fromTotal", label: "By dough weight" },
              ]}
            />

            {inputs.mode === "fromLoaves" ? (
              <div className="grid grid-cols-2 gap-3">
                <NumInput id="loaves" label="Loaves" value={inputs.loafCount} onChange={set("loafCount")} min="0" />
                <NumInput
                  id="loaf-weight"
                  label="Weight per loaf"
                  value={inputs.loafWeightG}
                  onChange={set("loafWeightG")}
                  min="0"
                  suffix="g"
                />
              </div>
            ) : (
              <NumInput
                id="total-dough"
                label="Total dough weight wanted"
                value={inputs.totalDoughG}
                onChange={set("totalDoughG")}
                min="0"
                suffix="g"
              />
            )}

            <NumInput
              id="hydration"
              label="Hydration target"
              value={inputs.hydrationPct}
              onChange={set("hydrationPct")}
              min="0"
              suffix="%"
              hint="Water as a % of the flour weight."
            />

            <div>
              <button
                type="button"
                onClick={() => setShowAdvanced((v) => !v)}
                className="flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline mt-1 focus:outline-none"
              >
                Advanced Options
                <ChevronDown className={`h-3 w-3 transition-transform ${showAdvanced ? "rotate-180" : ""}`} />
              </button>
              {showAdvanced && (
                <div className="flex flex-col gap-4 p-4 rounded-lg bg-secondary/20 border border-border mt-3">
                  <div className="grid grid-cols-2 gap-3">
                    <NumInput id="salt-pct" label="Salt" value={inputs.saltPct} onChange={set("saltPct")} min="0" suffix="%" />
                    <NumInput id="yeast-pct" label="Yeast" value={inputs.yeastPct} onChange={set("yeastPct")} min="0" suffix="%" />
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Salt and yeast are percentages of flour weight too. Set either to 0 to size a dough with no salt or no
                    commercial yeast.
                  </p>
                </div>
              )}
            </div>

            {hasErrors && (
              <ErrorNote>
                {tooBig
                  ? "That batch size is far outside any home or small bakery run — check the numbers."
                  : "Enter a batch size above zero and a hydration above zero."}
              </ErrorNote>
            )}

            <div className="flex gap-2.5 mt-1">
              <button
                type="button"
                onClick={handleCalculate}
                disabled={hasErrors}
                className={`flex-1 flex items-center justify-center gap-1.5 rounded-md font-bold h-10 text-base transition-all shadow-sm ${
                  hasErrors
                    ? "bg-muted text-muted-foreground cursor-not-allowed"
                    : "bg-primary hover:bg-primary/90 text-primary-foreground active:scale-[0.98]"
                }`}
              >
                Calculate
              </button>
              <button
                type="button"
                onClick={reset}
                aria-label="Reset"
                className="h-10 w-10 rounded-md border border-border bg-background hover:bg-secondary text-muted-foreground transition-colors flex items-center justify-center shrink-0 shadow-sm"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="bg-primary/10 border-l-4 border-primary rounded-lg p-5 text-center relative">
              <div className="flex justify-end absolute top-3 right-3">
                <button
                  onClick={handlePrint}
                  className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline focus:outline-none"
                >
                  <Printer className="h-3.5 w-3.5" /> Print
                </button>
              </div>
              <div className="text-xs font-bold text-primary mb-1 uppercase tracking-wider">Flour needed</div>
              <div className="text-4xl font-bold text-primary mb-1 tracking-tight">{kg(b.flourG)}</div>
              <div className="text-sm text-muted-foreground font-medium">
                for {kg(result.targetDoughG)} of dough at {fmt(b.hydrationPct, 1)}% hydration
              </div>
            </div>

            <StatStrip
              items={[
                { label: "Flour", value: kg(b.flourG), tone: "primary" },
                { label: "Water", value: `${fmt(result.waterMl, 0)} ml`, tone: "emerald" },
                { label: "Salt", value: fmtG(b.saltG) },
                { label: "Yeast", value: fmtG(b.yeastG) },
              ]}
            />

            <DetailTable rows={rows} />

            <div className="overflow-x-auto rounded-lg border border-border bg-card">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-secondary/40 border-b border-border text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                    <th className="p-2.5 pl-3">Batch</th>
                    <th className="p-2.5 text-right">Flour</th>
                    <th className="p-2.5 text-right">Water</th>
                    <th className="p-2.5 text-right">Salt</th>
                    <th className="p-2.5 pr-3 text-right">Yeast</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {result.scale.map((s) => (
                    <tr key={s.factor} className={s.factor === 1 ? "bg-primary/5 font-bold" : "hover:bg-secondary/20"}>
                      <td className="p-2.5 pl-3 font-semibold text-foreground">{s.factor}×</td>
                      <td className="p-2.5 text-right text-foreground">{gap(s.breakdown.flourG)}</td>
                      <td className="p-2.5 text-right text-foreground">{gap(s.breakdown.waterG)}</td>
                      <td className="p-2.5 text-right text-foreground">{gap(s.breakdown.saltG)}</td>
                      <td className="p-2.5 pr-3 text-right text-foreground">{gap(s.breakdown.yeastG)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="px-3 py-2 text-[11px] text-muted-foreground border-t border-border">
                Because the percentages are fixed, scaling is exact: 2× the flour is 2× everything else. Weights in grams.
              </p>
            </div>

            <GuideCard title="Total dough weight is not the same as flour weight">
              <p className="text-[13px] text-muted-foreground">
                A 900 g dough at {fmt(b.hydrationPct, 1)}% hydration is <strong className="text-foreground">{kg(b.flourG)}</strong>{" "}
                of flour, not 900 g. The flour share of a dough is
                {" "}
                <strong className="text-foreground">{fmt(b.totalDoughG > 0 ? (b.flourG / b.totalDoughG) * 100 : 0, 1)}%</strong>
                {" "}
                once water{toNum(inputs.saltPct) > 0 ? ", salt" : ""}
                {toNum(inputs.yeastPct) > 0 ? " and yeast" : ""} are counted.
                {style ? ` Your hydration sits in the ${style.label.toLowerCase()} band (${style.low}–${style.high}%).` : ""}
              </p>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
                {HYDRATION_STYLES.slice(0, 6).map((s) => (
                  <div key={s.key} className="text-[11px] text-muted-foreground">
                    <span className="font-bold text-foreground">{s.label}</span>: {s.low}–{s.high}%
                  </div>
                ))}
              </div>
            </GuideCard>

            <MethodCard
              verified={BAKERS_PERCENT_CONSTANTS_VERIFIED}
              formula={
                <>
                  <p>
                    <strong>Flour = total dough ÷ (1 + hydration ÷ 100 + salt ÷ 100 + yeast ÷ 100)</strong>
                  </p>
                  <p>
                    <strong>Then:</strong> water = flour × hydration ÷ 100, salt = flour × salt% ÷ 100, yeast = flour × yeast% ÷ 100
                  </p>
                </>
              }
              notes={[
                "This is the reverse of a forward baker's percentage: you start from the dough weight you want and back out the flour.",
                "Every ingredient is a percentage of flour weight, so the divisor is 1 + the sum of the percentages.",
                "Dough loses roughly 10–15% of its weight to evaporation and bake-off, so a 900 g dough bakes to about 780–810 g.",
                "Salt and yeast left at their defaults follow the standard 2% salt / 1% instant yeast formula for same-day bread.",
              ]}
            />
          </div>
        </div>

        <div className="max-w-[1180px] mt-8">
          <AdPlaceholder className="mb-10" />
          {/* SEO article + FAQ slot — populated by the racira-seo-template pass. */}
          <PopularCalculators exclude="/calculator/flour-weight-calculator" />
        </div>
      </div>
    </>
  );
};

const gap = (n: number) => fmt(n, n < 10 ? 1 : 0);

export default FlourWeightCalculator;
