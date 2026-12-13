"use client";
import React, { useState } from "react";
import { RotateCcw, Printer, ChevronDown } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import AdPlaceholder from "@/components/AdPlaceholder";
import PopularCalculators from "@/components/PopularCalculators";
import { butterToOil, toNum, trim, describeVolume, MAX_AMOUNT, DEFAULT_BUTTER_FAT } from "./bakingSubstitutionLogic";
import { BUTTER_FAT_OPTIONS, BAKING_SUBSTITUTION_CONSTANTS_VERIFIED } from "./bakingSubstitutionConstants";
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
  mode: "cup" | "g";
  butterfat: string;
}

const DEFAULTS: Inputs = { amount: "1", mode: "cup", butterfat: DEFAULT_BUTTER_FAT };

const ButterToOilSubstitutionCalculator = () => {
  const [inputs, setInputs] = useState<Inputs>(DEFAULTS);
  const [result, setResult] = useState(() => butterToOil(toNum(DEFAULTS.amount), DEFAULTS.mode, DEFAULTS.butterfat));
  const [showAdvanced, setShowAdvanced] = useState(false);
  const set = (k: keyof Inputs) => (v: string) => setInputs((prev) => ({ ...prev, [k]: v }));

  const amount = toNum(inputs.amount);
  const hasErrors = amount <= 0 || amount > MAX_AMOUNT;

  const calculate = () => {
    if (hasErrors) return;
    setResult(butterToOil(amount, inputs.mode, inputs.butterfat));
  };
  const reset = () => {
    setInputs(DEFAULTS);
    setResult(butterToOil(toNum(DEFAULTS.amount), DEFAULTS.mode, DEFAULTS.butterfat));
    setShowAdvanced(false);
  };

  const rows = [
    {
      label: "Oil by volume",
      value: result.oilDisplay,
      highlight: true,
    },
    { label: "Oil in millilitres", value: `${fmt(result.oilMl, 0)} ml` },
    { label: "Oil in tablespoons", value: `${trim(result.oilTbsp, 2)} tbsp` },
    { label: "Oil in cups (decimal)", value: `${trim(result.oilCups, 3)} cups` },
    {
      label: "Conversion factor",
      value: inputs.mode === "cup" ? "¾ of the butter's volume" : "0.78 ml of oil per gram of butter",
    },
    {
      label: "Butter fat assumed",
      value: `${trim(result.butterfat * 100, 0)}% fat · ${trim(result.waterShare * 100, 0)}% water and milk solids`,
    },
  ];

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Calculators", href: "/calculator" },
          { label: "Everyday Life", href: "/calculator#everyday-life" },
          { label: "Butter to Oil Substitution Calculator" },
        ]}
      />
      <div className="racira-page-container py-4">
        <h1 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight text-foreground">
          Butter to Oil Substitution Calculator
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-[460px_1fr] gap-6 items-start max-w-[1180px]">
          <div className="card-calculator flex flex-col gap-4 !p-4 shadow-sm border border-border bg-card">
            <SectionLabel>How is your recipe measuring the butter?</SectionLabel>
            <ModeToggle
              value={inputs.mode}
              onChange={set("mode")}
              options={[
                { value: "cup", label: "By volume (cups, tbsp)" },
                { value: "g", label: "By weight (grams)" },
              ]}
            />

            <NumInput
              id="butter-amount"
              label={inputs.mode === "cup" ? "Butter the recipe calls for" : "Butter the recipe calls for"}
              value={inputs.amount}
              onChange={set("amount")}
              min="0"
              suffix={inputs.mode === "cup" ? "cups" : "g"}
              hint={
                inputs.mode === "cup"
                  ? "1 cup is 2 sticks. The chart covers 1 tsp up to 4 cups."
                  : "Use the metric route when your recipe weighs the butter — grams are more accurate than cups."
              }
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
                    label="What kind of butter?"
                    value={inputs.butterfat}
                    onChange={set("butterfat")}
                    options={BUTTER_FAT_OPTIONS.map((o) => ({ value: o.key, label: `${o.label} — ${trim(o.fat * 100, 0)}% fat` }))}
                    hint="Only changes the fat-and-water breakdown below, not the ¾ oil volume."
                  />
                  <p className="text-[11px] text-muted-foreground">
                    {(BUTTER_FAT_OPTIONS.find((o) => o.key === inputs.butterfat) ?? BUTTER_FAT_OPTIONS[0]).note}
                  </p>
                </div>
              )}
            </div>

            {hasErrors && (
              <ErrorNote>
                Enter a butter amount above zero. If the figure is over {fmt(MAX_AMOUNT, 0)}, check the unit — that is an
                industrial batch, not a cake.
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
              <div className="text-xs font-bold text-primary mb-1 uppercase tracking-wider">Use this much oil</div>
              <div className="text-4xl font-bold text-primary mb-1 tracking-tight">{result.oilDisplay}</div>
              <div className="text-sm text-muted-foreground font-medium">
                in place of {inputs.mode === "cup" ? describeVolume(amount) : `${fmt(amount, 0)} g of butter`} · about{" "}
                {fmt(result.oilMl, 0)} ml
              </div>
            </div>

            <StatStrip
              items={[
                { label: "Oil", value: result.oilDisplay, tone: "primary" },
                { label: "Millilitres", value: `${fmt(result.oilMl, 0)} ml` },
                { label: "Tablespoons", value: `${trim(result.oilTbsp, 2)} tbsp` },
                { label: "Factor", value: "× 0.75" },
              ]}
            />

            <DetailTable rows={rows} />

            <WarningList items={result.warnings} />

            <GuideCard title="Why three-quarters and not the whole cup">
              <p className="text-[13px] text-muted-foreground">
                Butter is not pure fat. U.S. butter is at least 80% milkfat, with the remaining fifth being water and a
                little milk solids. Oil is 100% fat. So a cup of oil carries roughly 25% more fat than a cup of butter
                would — which is exactly why the published chart cuts the oil to{" "}
                <strong className="text-foreground">¾ cup per cup of butter</strong> rather than swapping one for one.
              </p>
              <p className="mt-3 text-[13px] text-muted-foreground">
                The water in butter also steams off during baking, helping lift. Without it, oil-based bakes are usually
                a little denser and noticeably moister — they also keep better, because oil does not firm up in the
                fridge. Neither effect is a fault; just do not expect a butter cake&apos;s crumb.
              </p>
            </GuideCard>

            <MethodCard
              verified={BAKING_SUBSTITUTION_CONSTANTS_VERIFIED}
              formula={
                <>
                  <p>
                    <strong>Oil by volume = butter volume × ¾</strong>
                  </p>
                  <p>
                    <strong>Oil in ml = butter in grams × 0.78</strong>
                  </p>
                  <p>
                    <strong>Butter water and solids = 1 − butterfat</strong>
                  </p>
                </>
              }
              notes={[
                "The published chart gives one ratio, not separate ones for softened and melted butter — ¾ cup of oil per cup of butter covers both.",
                "Volume for volume, 1 cup of butter (2 sticks) becomes ¾ cup of oil; ½ cup becomes ¼ cup + 2 tbsp; 1 tbsp becomes 2¼ tsp.",
                "On the metric side the chart states 100 g of butter → 78 ml of oil, which is the same ¾ rule with butter's density folded in.",
                "Olive oil is the chart's example, but any liquid cooking oil behaves the same. Use a light or neutral oil when you do not want the flavour.",
                "This is a baking and cooking swap. It does not apply to recipes where butter is creamed with sugar for aeration — there, keep the butter or expect a flatter result.",
              ]}
            />
          </div>
        </div>

        <div className="max-w-[1180px] mt-8">
          <AdPlaceholder className="mb-10" />
          {/* SEO article + FAQ slot — populated by the racira-seo-template pass. */}
          <PopularCalculators exclude="/calculator/butter-to-oil-substitution-calculator" />
        </div>
      </div>
    </>
  );
};

export default ButterToOilSubstitutionCalculator;
