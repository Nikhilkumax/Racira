"use client";
import React, { useState } from "react";
import { RotateCcw, Printer, ChevronDown } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import AdPlaceholder from "@/components/AdPlaceholder";
import PopularCalculators from "@/components/PopularCalculators";
import { fatSwap, toNum, trim, DEFAULT_BUTTER_FAT } from "./bakingSubstitutionLogic";
import {
  BUTTER_FAT_OPTIONS,
  SHORTENING_RECIPE_VOLUME_SWAP,
  BAKING_SUBSTITUTION_CONSTANTS_VERIFIED,
} from "./bakingSubstitutionConstants";
import {
  NumInput,
  SelectInput,
  SectionLabel,
  ModeToggle,
  DetailTable,
  StatStrip,
  GuideCard,
  MethodCard,
  ErrorNote,
  WarningList,
  fmt,
} from "./bakingSubstitutionInputs";

interface Inputs {
  amount: string;
  direction: "butterToShortening" | "shorteningToButter";
  butterfat: string;
}

const DEFAULTS: Inputs = { amount: "113", direction: "butterToShortening", butterfat: DEFAULT_BUTTER_FAT };

const ShorteningToButterSubstitutionCalculator = () => {
  const [inputs, setInputs] = useState<Inputs>(DEFAULTS);
  const [result, setResult] = useState(() =>
    fatSwap(toNum(DEFAULTS.amount), DEFAULTS.direction, DEFAULTS.butterfat),
  );
  const [showAdvanced, setShowAdvanced] = useState(false);
  const set = (k: keyof Inputs) => (v: string) => setInputs((prev) => ({ ...prev, [k]: v }));

  const amount = toNum(inputs.amount);
  const hasErrors = amount <= 0 || amount > 100000;

  const calculate = () => {
    if (hasErrors) return;
    setResult(fatSwap(amount, inputs.direction, inputs.butterfat));
  };
  const reset = () => {
    setInputs(DEFAULTS);
    setResult(fatSwap(toNum(DEFAULTS.amount), DEFAULTS.direction, DEFAULTS.butterfat));
    setShowAdvanced(false);
  };

  const toShortening = result.direction === "butterToShortening";
  const inputName = toShortening ? "butter" : "shortening";
  const outputName = toShortening ? "shortening" : "butter";

  const rows = [
    { label: `${inputName[0].toUpperCase()}${inputName.slice(1)} in the recipe`, value: `${fmt(result.inputG, 1)} g` },
    {
      label: `Use this much ${outputName}`,
      value: `${fmt(result.outputG, 1)} g`,
      highlight: true,
    },
    { label: "Fat matched on both sides", value: `${fmt(result.fatG, 1)} g` },
    {
      label: toShortening ? "Shortening fat content" : "Butter fat content",
      value: toShortening ? "100% fat, 0% water" : `${trim(result.butterfat * 100, 0)}% fat`,
    },
    {
      label: "Manufacturers' spoon-for-spoon rule",
      value: `1 : ${trim(SHORTENING_RECIPE_VOLUME_SWAP, 2)} by volume`,
    },
  ];

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Calculators", href: "/calculator" },
          { label: "Everyday Life", href: "/calculator#everyday-life" },
          { label: "Shortening to Butter Substitution Calculator" },
        ]}
      />
      <div className="racira-page-container py-4">
        <h1 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight text-foreground">
          Shortening to Butter Substitution Calculator
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-[460px_1fr] gap-6 items-start max-w-[1180px]">
          <div className="card-calculator flex flex-col gap-4 !p-4 shadow-sm border border-border bg-card">
            <SectionLabel>Which way are you swapping?</SectionLabel>
            <ModeToggle
              value={inputs.direction}
              onChange={set("direction")}
              options={[
                { value: "butterToShortening", label: "Butter → shortening" },
                { value: "shorteningToButter", label: "Shortening → butter" },
              ]}
            />

            <NumInput
              id="fat-amount"
              label={`${inputName[0].toUpperCase()}${inputName.slice(1)} in the recipe`}
              value={inputs.amount}
              onChange={set("amount")}
              min="0"
              suffix="g"
              hint="Weighing in grams is the only way this swap works — one cup of shortening and one cup of butter do not weigh the same."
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
                  <SelectInput
                    id="butterfat"
                    label="Butterfat of the butter you are using"
                    value={inputs.butterfat}
                    onChange={set("butterfat")}
                    options={BUTTER_FAT_OPTIONS.map((o) => ({ value: o.key, label: `${o.label} — ${trim(o.fat * 100, 0)}% fat` }))}
                    hint="Butter is not all fat, so this figure drives the whole calculation."
                  />
                  <p className="text-[11px] text-muted-foreground">
                    {(BUTTER_FAT_OPTIONS.find((o) => o.key === inputs.butterfat) ?? BUTTER_FAT_OPTIONS[0]).note}
                  </p>
                </div>
              )}
            </div>

            {hasErrors && (
              <ErrorNote>
                Enter a weight above zero grams (under 100 kg). Shortening and butter are weighed, not counted, in this
                swap.
              </ErrorNote>
            )}

            <div className="flex gap-2.5 mt-1">
              <button
                type="button"
                onClick={calculate}
                onKeyDown={(e) => {
                  if (e.key === "Enter") calculate();
                }}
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
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline focus:outline-none"
                >
                  <Printer className="h-3.5 w-3.5" /> Print
                </button>
              </div>
              <div className="text-xs font-bold text-primary mb-1 uppercase tracking-wider">Fat-matched amount</div>
              <div className="text-4xl font-bold text-primary mb-1 tracking-tight">{fmt(result.outputG, 1)} g</div>
              <div className="text-sm text-muted-foreground font-medium">
                of {outputName}, carrying the same {fmt(result.fatG, 1)} g of fat as {fmt(result.inputG, 1)} g of{" "}
                {inputName}
              </div>
            </div>

            <StatStrip
              items={[
                { label: inputName, value: `${fmt(result.inputG, 0)} g` },
                { label: outputName, value: `${fmt(result.outputG, 0)} g`, tone: "primary" },
                { label: "Fat", value: `${fmt(result.fatG, 0)} g`, tone: "emerald" },
                { label: "Butterfat", value: `${trim(result.butterfat * 100, 0)}%` },
              ]}
            />

            <DetailTable rows={rows} />

            <WarningList items={result.warnings} />

            <GuideCard title="Two honest answers, and why this one is the accurate one">
              <p className="text-[13px] text-muted-foreground">
                Ask a shortening manufacturer and you get a simple rule: use the same measure —{" "}
                <strong className="text-foreground">1 cup of shortening for 1 cup of butter</strong>. That works, because
                it swaps two fats at roughly the same volume and most home bakers cannot taste the difference in a
                cookie.
              </p>
              <p className="mt-3 text-[13px] text-muted-foreground">
                But it is not a fat-for-fat swap. Vegetable shortening is <strong className="text-foreground">100% fat and 0%
                water</strong>. U.S. butter is at least 80% milkfat, so a fifth of its weight is water and milk solids.
                Match the grams of <em>fat</em> — this calculator — and the pastry, pie crust or shortbread behaves the
                way it did; swap by volume and you quietly add fat.
              </p>
              <p className="mt-3 text-[13px] text-muted-foreground">
                The trade-off runs the other way too: the water in butter steams and helps lift, and its milk solids
                brown. Shortening gives a higher, flakier result and a longer shelf life; butter tastes like butter. Pick
                by what you want the bake to do, then use this figure for the amount.
              </p>
            </GuideCard>

            <MethodCard
              verified={BAKING_SUBSTITUTION_CONSTANTS_VERIFIED}
              formula={
                <>
                  <p>
                    <strong>Butter fat = butter weight × butterfat %</strong>
                  </p>
                  <p>
                    <strong>Shortening weight = butter fat ÷ 100%</strong>
                  </p>
                  <p>
                    <strong>Butter weight = shortening weight ÷ butterfat %</strong>
                  </p>
                </>
              }
              notes={[
                "Shortening is treated as 100% fat, 0% water — USDA's Standard Reference entry for household vegetable shortening lists 12.796 g of fat and 0.00 g of water per 12.8 g tablespoon.",
                "U.S. butter must be at least 80% milkfat under the grade standard, which is the default here. European-style butter is sold at 82%; light or spreadable butter can be 65% or lower and its label is the figure to trust.",
                "Because the two ingredients do not weigh the same per cup, every figure in this calculator is by weight. If your recipe is written in cups, weigh the butter first.",
                "A pure fat swap also changes texture: shortening produces a higher, more tender crumb; butter adds water (lift) and milk solids (browning and flavour).",
                "For pie crust and laminated pastry, weigh both fats. For drop cookies and quick breads, the spoon-for-spoon rule is usually good enough.",
              ]}
            />
          </div>
        </div>

        <div className="max-w-[1180px] mt-8">
          <AdPlaceholder className="mb-10" />
          {/* SEO article + FAQ slot — populated by the racira-seo-template pass. */}
          <PopularCalculators exclude="/calculator/shortening-to-butter-substitution-calculator" />
        </div>
      </div>
    </>
  );
};

export default ShorteningToButterSubstitutionCalculator;
