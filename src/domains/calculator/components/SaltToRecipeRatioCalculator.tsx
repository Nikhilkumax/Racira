"use client";
import React, { useState } from "react";
import { RotateCcw, Printer, ChevronDown } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import AdPlaceholder from "@/components/AdPlaceholder";
import PopularCalculators from "@/components/PopularCalculators";
import { computeBreakdown, saltPlan, saltStyleFor, toNum, type SaltKind } from "./bakersPercentLogic";
import { SALT_PCT_STYLES, BAKERS_PERCENT_CONSTANTS_VERIFIED } from "./bakersPercentConstants";
import { fmt, NumInput, SelectInput, SectionLabel, ModeToggle, DetailTable, StatStrip, GuideCard, MethodCard, ErrorNote } from "./bakersPercentInputs";

const KIND_OPTIONS = [
  { value: "table", label: "Table salt (1 tsp = 6 g)" },
  { value: "mortonKosher", label: "Morton kosher (1 tsp = 5.33 g)" },
  { value: "diamondKosher", label: "Diamond Crystal kosher (1 tsp = 2.67 g)" },
];

interface Inputs {
  mode: "forward" | "reverse";
  flourG: string;
  saltPct: string;
  saltG: string;
  kind: SaltKind;
  hydrationPct: string;
}

const DEFAULTS: Inputs = {
  mode: "forward",
  flourG: "1000",
  saltPct: "2",
  saltG: "20",
  kind: "table",
  hydrationPct: "70",
};

interface Result {
  flourG: number;
  saltPct: number;
  saltG: number;
  kind: SaltKind;
  teaspoons: number;
  tablespoons: number;
  tspByKind: Record<SaltKind, number>;
  /** Salt as a share of the finished dough (not the baker's %). */
  pctOfDough: number;
  doughG: number;
  /** Salt needed to reach the 2% reference, for the "how does this compare" line. */
  standardSaltG: number;
  standardDiffG: number;
  /** Reverse mode: flour that a fixed salt weight seasons at the 2% reference. */
  flourAtStandardPct: number;
}

function calculate(i: Inputs): Result {
  const flourG = toNum(i.flourG);
  const saltG = i.mode === "forward" ? flourG * (toNum(i.saltPct) / 100) : toNum(i.saltG);
  const saltPct = i.mode === "forward" ? toNum(i.saltPct) : (flourG > 0 ? (saltG / flourG) * 100 : 0);
  const doughG = computeBreakdown({
    flourG,
    hydrationPct: toNum(i.hydrationPct),
    saltPct,
    yeastPct: 0,
  }).totalDoughG;
  const plan = saltPlan(flourG, saltPct, i.kind, doughG);
  const standardSaltG = flourG * 0.02;
  return {
    flourG,
    saltPct,
    saltG: plan.saltG,
    kind: i.kind,
    teaspoons: plan.teaspoons,
    tablespoons: plan.tablespoons,
    tspByKind: plan.tspByKind,
    pctOfDough: plan.pctOfDough,
    doughG,
    standardSaltG,
    standardDiffG: plan.saltG - standardSaltG,
    flourAtStandardPct: saltG > 0 ? saltG / 0.02 : 0,
  };
}

const SaltToRecipeRatioCalculator = () => {
  const [inputs, setInputs] = useState<Inputs>(DEFAULTS);
  const [result, setResult] = useState<Result>(() => calculate(DEFAULTS));
  const [showAdvanced, setShowAdvanced] = useState(false);
  const set = (k: keyof Inputs) => (v: string) => setInputs((prev) => ({ ...prev, [k]: v }));

  const flourG = toNum(inputs.flourG);
  const saltPct = toNum(inputs.saltPct);
  const saltG = toNum(inputs.saltG);
  const hasErrors =
    flourG <= 0 ||
    flourG > 100000 ||
    (inputs.mode === "forward" ? saltPct < 0 || saltPct > 25 : saltG <= 0 || saltG > 2000);

  const handleCalculate = () => {
    if (!hasErrors) setResult(calculate(inputs));
  };
  const reset = () => {
    setInputs(DEFAULTS);
    setResult(calculate(DEFAULTS));
    setShowAdvanced(false);
  };
  const handlePrint = () => window.print();

  const style = saltStyleFor(result.saltPct);
  const rows = [
    { label: "Flour", value: `${fmt(result.flourG)} g` },
    { label: `Salt (${fmt(result.saltPct, 2)}% of flour)`, value: `${fmt(result.saltG, 2)} g`, highlight: true },
    { label: "Level teaspoons (your salt)", value: `${fmt(result.teaspoons, 2)} tsp · ${fmt(result.tablespoons, 2)} tbsp` },
    { label: "Table salt", value: `${fmt(result.tspByKind.table, 2)} tsp` },
    { label: "Morton kosher", value: `${fmt(result.tspByKind.mortonKosher, 2)} tsp` },
    { label: "Diamond Crystal kosher", value: `${fmt(result.tspByKind.diamondKosher, 2)} tsp` },
    { label: "Salt as % of finished dough", value: `${fmt(result.pctOfDough, 2)}%` },
    { label: "Finished dough weight", value: `${fmt(result.doughG)} g`, total: true },
  ];

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Calculators", href: "/calculator" },
          { label: "Everyday Life", href: "/calculator#everyday-life" },
          { label: "Salt to Recipe Ratio Calculator" },
        ]}
      />
      <div className="racira-page-container py-4">
        <h1 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight text-foreground">
          Salt to Recipe Ratio Calculator
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-[460px_1fr] gap-6 items-start max-w-[1180px]">
          <div className="card-calculator flex flex-col gap-4 !p-4 shadow-sm border border-border bg-card">
            <SectionLabel>What are you solving for?</SectionLabel>
            <ModeToggle
              value={inputs.mode}
              onChange={set("mode")}
              options={[
                { value: "forward", label: "Salt for a salt %" },
                { value: "reverse", label: "Salt % from an amount" },
              ]}
            />

            <NumInput id="flour" label="Flour weight" value={inputs.flourG} onChange={set("flourG")} min="0" suffix="g" />

            {inputs.mode === "forward" ? (
              <NumInput
                id="salt-pct"
                label="Salt target"
                value={inputs.saltPct}
                onChange={set("saltPct")}
                min="0"
                suffix="%"
                hint="Baker's percentage: salt as a % of the flour weight. 2% is the standard bread level."
              />
            ) : (
              <NumInput
                id="salt-g"
                label="Salt already in the recipe"
                value={inputs.saltG}
                onChange={set("saltG")}
                min="0"
                suffix="g"
                hint="Weigh it if you can. Volume is a poor measure of salt."
              />
            )}

            <SelectInput
              id="salt-kind"
              label="Salt you measure with"
              value={inputs.kind}
              onChange={(v) => setInputs((p) => ({ ...p, kind: v as SaltKind }))}
              options={KIND_OPTIONS}
              hint="Brands differ only in crystal size, so the grams stay the same while the teaspoons do not."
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
                  <NumInput
                    id="hydration"
                    label="Hydration"
                    value={inputs.hydrationPct}
                    onChange={set("hydrationPct")}
                    min="0"
                    suffix="%"
                    hint="Used only to report salt as a share of the finished dough weight."
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Salt dissolved in the water is the same seasoning whatever the hydration, but the share of the finished
                    dough falls as hydration rises.
                  </p>
                </div>
              )}
            </div>

            {hasErrors && (
              <ErrorNote>
                {inputs.mode === "forward"
                  ? "Enter a flour weight above zero, and a salt percentage between 0 and 25."
                  : "Enter a flour weight above zero and a salt amount above zero (under 2 kg)."}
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
              <div className="text-xs font-bold text-primary mb-1 uppercase tracking-wider">Salt</div>
              <div className="text-4xl font-bold text-primary mb-1 tracking-tight">{fmt(result.saltG, 1)} g</div>
              <div className="text-sm text-muted-foreground font-medium">
                {fmt(result.teaspoons, 2)} tsp of {kindLabel(result.kind).toLowerCase()} · {fmt(result.saltPct, 2)}% of flour
              </div>
            </div>

            <StatStrip
              items={[
                { label: "Baker's %", value: `${fmt(result.saltPct, 2)}%`, tone: "primary" },
                { label: "Of finished dough", value: `${fmt(result.pctOfDough, 2)}%` },
                { label: "Total dough", value: `${fmt(result.doughG)} g`, tone: "emerald" },
              ]}
            />

            <DetailTable rows={rows} />

            <GuideCard title="How much salt is normal?">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                {SALT_PCT_STYLES.map((s) => {
                  const isActive = style?.key === s.key;
                  return (
                    <div key={s.key} className={`flex flex-col rounded-md px-2 py-1.5 ${isActive ? "bg-primary/10 border border-primary/30" : ""}`}>
                      <span className={`text-[12px] font-bold ${isActive ? "text-primary" : "text-foreground"}`}>
                        {s.label}: {s.low}–{s.high}%
                      </span>
                      <span className="text-[11px] text-muted-foreground">{s.note}</span>
                    </div>
                  );
                })}
              </div>
              <p className="text-[12px] text-muted-foreground mt-3">
                At {fmt(result.saltPct, 2)}% you are{" "}
                {Math.abs(result.standardDiffG) < 0.05
                  ? "exactly on"
                  : `${fmt(Math.abs(result.standardDiffG), 2)} g ${result.standardDiffG > 0 ? "above" : "below"}`}{" "}
                the 2% bread reference ({fmt(result.standardSaltG, 2)} g for this flour weight). Salt is usually kept between
                1.5% and 2.5% of flour weight: less tastes flat, more starts to inhibit the yeast.
              </p>
            </GuideCard>

            <div className="rounded-xl border border-border bg-card p-4">
              <h3 className="text-sm font-bold text-foreground mb-1">Same seasoning, different crystal</h3>
              <p className="text-[13px] text-muted-foreground">
                {fmt(result.saltG, 2)} g of salt is {fmt(result.tspByKind.table, 2)} tsp of table salt,{" "}
                {fmt(result.tspByKind.mortonKosher, 2)} tsp of Morton kosher or{" "}
                {fmt(result.tspByKind.diamondKosher, 2)} tsp of Diamond Crystal. Diamond Crystal flakes are hollow, so the same
                teaspoon weighs roughly half as much — swapping brands by volume changes the seasoning by 2×.
              </p>
            </div>

            {inputs.mode === "reverse" && (
              <div className="rounded-xl border border-border bg-card p-4">
                <h3 className="text-sm font-bold text-foreground mb-1">What that amount seasons</h3>
                <p className="text-[13px] text-muted-foreground">
                  {fmt(result.saltG, 2)} g of salt is the 2% standard for{" "}
                  <strong className="text-foreground">{fmt(result.flourAtStandardPct)} g</strong> of flour. In your batch it
                  works out to {fmt(result.saltPct, 2)}%, so it is{" "}
                  {result.saltPct >= 1.5 && result.saltPct <= 2.5 ? "inside" : "outside"} the usual 1.5–2.5% window.
                </p>
              </div>
            )}

            <MethodCard
              verified={BAKERS_PERCENT_CONSTANTS_VERIFIED}
              formula={
                <>
                  <p>
                    <strong>Salt = flour × salt % ÷ 100</strong>
                  </p>
                  <p>
                    <strong>Salt % = salt weight ÷ flour weight × 100</strong>
                  </p>
                  <p>
                    <strong>Teaspoons = salt weight ÷ grams per teaspoon of that salt</strong>
                  </p>
                </>
              }
              notes={[
                "Salt is measured against the flour, not the water, so a wetter dough does not automatically need more salt.",
                "By weight, all three salts season identically. Only the volume differs, because the crystals differ in size and shape.",
                "Diamond Crystal kosher is about half the weight of table salt per teaspoon; Morton kosher is in between.",
                "Iodised, fine sea and table salt are close enough in weight per teaspoon to use the same figure — coarse flakes are not.",
              ]}
            />
          </div>
        </div>

        <div className="max-w-[1180px] mt-8">
          <AdPlaceholder className="mb-10" />
          {/* SEO article + FAQ slot — populated by the racira-seo-template pass. */}
          <PopularCalculators exclude="/calculator/salt-to-recipe-ratio-calculator" />
        </div>
      </div>
    </>
  );
};

function kindLabel(k: SaltKind): string {
  return k === "table" ? "Table salt" : k === "mortonKosher" ? "Morton kosher salt" : "Diamond Crystal kosher salt";
}

export default SaltToRecipeRatioCalculator;
