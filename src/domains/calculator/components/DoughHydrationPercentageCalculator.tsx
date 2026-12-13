"use client";
import React, { useState } from "react";
import { RotateCcw, Printer, ChevronDown } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import AdPlaceholder from "@/components/AdPlaceholder";
import PopularCalculators from "@/components/PopularCalculators";
import {
  computeBreakdown,
  hydrationFromWeights,
  shiftHydration,
  styleForHydration,
  flourRangeFor,
  toNum,
  type Breakdown,
} from "./bakersPercentLogic";
import { HYDRATION_STYLES, FLOUR_ABSORPTION, BAKERS_PERCENT_CONSTANTS_VERIFIED } from "./bakersPercentConstants";
import {
  fmt,
  fmtG,
  NumInput,
  SelectInput,
  SectionLabel,
  ModeToggle,
  DetailTable,
  StatStrip,
  GuideCard,
  MethodCard,
  ErrorNote,
} from "./bakersPercentInputs";

interface Inputs {
  mode: "fromHydration" | "fromWater";
  flourG: string;
  hydrationPct: string;
  waterG: string;
  saltPct: string;
  yeastPct: string;
  flourKind: string;
}

const DEFAULTS: Inputs = {
  mode: "fromHydration",
  flourG: "500",
  hydrationPct: "70",
  waterG: "350",
  saltPct: "2",
  yeastPct: "1",
  flourKind: "bread",
};

interface Result {
  breakdown: Breakdown;
  hydrationPct: number;
  waterMl: number;
  waterPctOfDough: number;
  /** Dough weight without salt and yeast — the hydration-only view. */
  flourWaterG: number;
  shiftTo: { target: number; waterDeltaG: number; newTotalG: number } | null;
}

function calculate(i: Inputs): Result {
  const flourG = toNum(i.flourG);
  const hydrationPct = i.mode === "fromHydration" ? toNum(i.hydrationPct) : hydrationFromWeights(toNum(i.waterG), flourG);
  const breakdown = computeBreakdown({
    flourG,
    hydrationPct,
    saltPct: toNum(i.saltPct),
    yeastPct: toNum(i.yeastPct),
  });
  const flourWaterG = breakdown.flourG + breakdown.waterG;
  // A useful "what if": the next common hydration step, as an actionable change.
  const nextStep = hydrationPct > 0 ? Math.round(hydrationPct / 5) * 5 + 5 : 0;
  const shift = spreadShift(breakdown, nextStep);
  return {
    breakdown,
    hydrationPct,
    waterMl: breakdown.waterG,
    waterPctOfDough: breakdown.totalDoughG > 0 ? (breakdown.waterG / breakdown.totalDoughG) * 100 : 0,
    flourWaterG,
    shiftTo: shift,
  };
}

function spreadShift(b: Breakdown, target: number) {
  if (!(target > 0) || !(b.flourG > 0)) return null;
  const s = shiftHydration(b, target);
  return { target, waterDeltaG: s.waterDeltaG, newTotalG: s.newTotalG };
}

const flourOptions = FLOUR_ABSORPTION.map((f) => ({ value: f.key, label: f.label }));

const DoughHydrationPercentageCalculator = () => {
  const [inputs, setInputs] = useState<Inputs>(DEFAULTS);
  const [result, setResult] = useState<Result>(() => calculate(DEFAULTS));
  const [showAdvanced, setShowAdvanced] = useState(false);
  const set = (k: keyof Inputs) => (v: string) => setInputs((prev) => ({ ...prev, [k]: v }));

  const flourG = toNum(inputs.flourG);
  const waterG = toNum(inputs.waterG);
  const hydrationInput = toNum(inputs.hydrationPct);
  const flourTooBig = flourG > 100000;
  const hasErrors =
    flourG <= 0 || (inputs.mode === "fromHydration" ? hydrationInput <= 0 : waterG < 0) || flourTooBig;
  const extremeHydration = inputs.mode === "fromHydration" && hydrationInput > 200;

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
  const style = styleForHydration(result.hydrationPct);
  const absorption = flourRangeFor(inputs.flourKind);
  const inAbsorptionBand = absorption
    ? result.hydrationPct >= absorption.low && result.hydrationPct <= absorption.high
    : false;

  const rows = [
    { label: "Flour (100%)", value: fmtG(b.flourG) },
    { label: `Water (${fmt(b.hydrationPct, 1)}%)`, value: `${fmtG(b.waterG)} · ${fmt(result.waterMl, 0)} ml`, highlight: true },
    { label: `Salt (${fmt(b.saltPct, 2)}%)`, value: fmtG(b.saltG) },
    { label: `Yeast (${fmt(b.yeastPct, 2)}%)`, value: fmtG(b.yeastG) },
    { label: "Flour + water", value: fmtG(result.flourWaterG) },
    { label: "Total dough", value: fmtG(b.totalDoughG), total: true },
  ];

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Calculators", href: "/calculator" },
          { label: "Everyday Life", href: "/calculator#everyday-life" },
          { label: "Dough Hydration Percentage Calculator" },
        ]}
      />
      <div className="racira-page-container py-4">
        <h1 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight text-foreground">
          Dough Hydration Percentage Calculator
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-[460px_1fr] gap-6 items-start max-w-[1180px]">
          <div className="card-calculator flex flex-col gap-4 !p-4 shadow-sm border border-border bg-card">
            <SectionLabel>What are you solving for?</SectionLabel>
            <ModeToggle
              value={inputs.mode}
              onChange={set("mode")}
              options={[
                { value: "fromHydration", label: "Water from hydration" },
                { value: "fromWater", label: "Hydration from water" },
              ]}
            />

            <NumInput
              id="flour"
              label="Flour weight"
              value={inputs.flourG}
              onChange={set("flourG")}
              min="0"
              suffix="g"
              hint="Flour is always 100% in baker's percentage."
            />

            {inputs.mode === "fromHydration" ? (
              <NumInput
                id="hydration"
                label="Hydration target"
                value={inputs.hydrationPct}
                onChange={set("hydrationPct")}
                min="0"
                suffix="%"
              />
            ) : (
              <NumInput
                id="water"
                label="Water already weighed"
                value={inputs.waterG}
                onChange={set("waterG")}
                min="0"
                suffix="g"
              />
            )}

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
                    <NumInput id="salt" label="Salt" value={inputs.saltPct} onChange={set("saltPct")} min="0" suffix="%" />
                    <NumInput id="yeast" label="Yeast" value={inputs.yeastPct} onChange={set("yeastPct")} min="0" suffix="%" />
                  </div>
                  <SelectInput
                    id="flour-kind"
                    label="Flour type"
                    value={inputs.flourKind}
                    onChange={set("flourKind")}
                    options={flourOptions}
                    hint="Used only to compare your hydration with that flour's typical absorption."
                  />
                </div>
              )}
            </div>

            {hasErrors && (
              <ErrorNote>
                {flourTooBig
                  ? "That flour weight is far outside any kitchen batch — check the number."
                  : "Enter a flour weight above zero and a hydration or water figure above zero."}
              </ErrorNote>
            )}
            {!hasErrors && extremeHydration && (
              <p className="text-xs text-amber-600 font-medium">
                Above 200% hydration the dough stops behaving like bread dough — this is normally a batter or a poolish.
              </p>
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
              <div className="text-xs font-bold text-primary mb-1 uppercase tracking-wider">Dough Hydration</div>
              <div className="text-4xl font-bold text-primary mb-1 tracking-tight">{fmt(result.hydrationPct, 1)}%</div>
              <div className="text-sm text-muted-foreground font-medium">
                {fmtG(b.flourG)} flour + <span className="font-bold text-foreground">{fmtG(b.waterG)}</span> water
              </div>
            </div>

            <StatStrip
              items={[
                { label: "Flour", value: fmtG(b.flourG) },
                { label: "Water", value: `${fmt(result.waterMl, 0)} ml`, tone: "primary" },
                { label: "Total dough", value: fmtG(b.totalDoughG), tone: "emerald" },
              ]}
            />

            <DetailTable rows={rows} />

            <GuideCard title="Hydration by bread style">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                {HYDRATION_STYLES.map((s) => {
                  const active = style?.key === s.key;
                  return (
                    <div
                      key={s.key}
                      className={`flex flex-col rounded-md px-2 py-1.5 ${active ? "bg-primary/10 border border-primary/30" : ""}`}
                    >
                      <span className={`text-[12px] font-bold ${active ? "text-primary" : "text-foreground"}`}>
                        {s.label}: {s.low}–{s.high}%
                      </span>
                      <span className="text-[11px] text-muted-foreground">{s.note}</span>
                    </div>
                  );
                })}
              </div>
              <p className="text-[12px] text-muted-foreground mt-3">
                Your dough sits at <strong className="text-foreground">{fmt(result.hydrationPct, 1)}%</strong>
                {style ? ` — inside the ${style.label.toLowerCase()} band.` : " — outside the common bands for these styles."}
                {absorption && (
                  <>
                    {" "}
                    Typical absorption for {absorption.label.toLowerCase()} is {absorption.low}–{absorption.high}%
                    {inAbsorptionBand ? " — your dough is in range." : " — your dough is outside that range."}
                  </>
                )}
              </p>
            </GuideCard>

            {result.shiftTo && (
              <div className="rounded-xl border border-border bg-card p-4">
                <h3 className="text-sm font-bold text-foreground mb-1">Next step up: {fmt(result.shiftTo.target, 0)}% hydration</h3>
                <p className="text-[13px] text-muted-foreground">
                  Add <strong className="text-foreground">{fmtG(result.shiftTo.waterDeltaG)}</strong> water to the same flour
                  and the dough reaches {fmt(result.shiftTo.target, 0)}% hydration and {fmtG(result.shiftTo.newTotalG)} total.
                </p>
              </div>
            )}

            <MethodCard
              verified={BAKERS_PERCENT_CONSTANTS_VERIFIED}
              formula={
                <>
                  <p>
                    <strong>Water = flour × hydration ÷ 100</strong>
                  </p>
                  <p>
                    <strong>Hydration % = water ÷ flour × 100</strong>
                  </p>
                  <p>
                    <strong>Total dough = flour × (1 + hydration ÷ 100 + salt ÷ 100 + yeast ÷ 100)</strong>
                  </p>
                </>
              }
              notes={[
                "Baker's percentage measures every ingredient against the flour, which is always 100%. It makes a formula scalable: the same percentages work for 500 g or 5 kg.",
                "Hydration is a weight ratio, not a volume one. 700 g of water is 700 ml at room temperature.",
                "Salt and yeast percentages are optional here — they change total dough weight, not hydration.",
                "Higher-protein flours absorb more water, so a bread flour at 70% feels firmer than an all-purpose at the same figure.",
              ]}
            />
          </div>
        </div>

        <div className="max-w-[1180px] mt-8">
          <AdPlaceholder className="mb-10" />
          {/* SEO article + FAQ slot — populated by the racira-seo-template pass. */}
          <PopularCalculators exclude="/calculator/dough-hydration-percentage-calculator" />
        </div>
      </div>
    </>
  );
};

export default DoughHydrationPercentageCalculator;
