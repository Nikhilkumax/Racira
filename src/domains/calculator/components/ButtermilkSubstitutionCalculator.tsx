"use client";
import React, { useState } from "react";
import { RotateCcw, Printer, ChevronDown } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import AdPlaceholder from "@/components/AdPlaceholder";
import PopularCalculators from "@/components/PopularCalculators";
import { buttermilkPlan, toNum, fmt, describeVolume, MAX_AMOUNT } from "./bakingSubstitutionLogic";
import { BAKING_SUBSTITUTION_CONSTANTS_VERIFIED } from "./bakingSubstitutionConstants";
import {
  NumInput,
  SelectInput,
  SectionLabel,
  DetailTable,
  StatStrip,
  GuideCard,
  MethodCard,
  ErrorNote,
  SubstitutionTable,
} from "./bakingSubstitutionInputs";

interface Inputs {
  cups: string;
  method: string;
}

const DEFAULTS: Inputs = { cups: "1", method: "acid" };

const ButtermilkSubstitutionCalculator = () => {
  const [inputs, setInputs] = useState<Inputs>(DEFAULTS);
  const [result, setResult] = useState(() => buttermilkPlan(toNum(DEFAULTS.cups)));
  const [showAdvanced, setShowAdvanced] = useState(false);
  const set = (k: keyof Inputs) => (v: string) => setInputs((prev) => ({ ...prev, [k]: v }));

  const cups = toNum(inputs.cups);
  const hasErrors = cups <= 0 || cups > MAX_AMOUNT;

  const calculate = () => {
    if (hasErrors) return;
    setResult(buttermilkPlan(cups));
  };
  const reset = () => {
    setInputs(DEFAULTS);
    setResult(buttermilkPlan(toNum(DEFAULTS.cups)));
    setShowAdvanced(false);
  };

  const chosen = result.substitutes.find((s) => s.key === inputs.method) ?? result.primary;

  const rows = [
    { label: "Buttermilk the recipe calls for", value: describeVolume(result.cups) },
    { label: "Method", value: chosen.label, highlight: true },
    ...chosen.components.map((c) => ({
      label: c.name,
      value: c.display,
      note: c.note,
    })),
  ];

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Calculators", href: "/calculator" },
          { label: "Everyday Life", href: "/calculator#everyday-life" },
          { label: "Buttermilk Substitution Calculator" },
        ]}
      />
      <div className="racira-page-container py-4">
        <h1 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight text-foreground">
          Buttermilk Substitution Calculator
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-[460px_1fr] gap-6 items-start max-w-[1180px]">
          <div className="card-calculator flex flex-col gap-4 !p-4 shadow-sm border border-border bg-card">
            <SectionLabel>What does the recipe need?</SectionLabel>

            <NumInput
              id="buttermilk-cups"
              label="Buttermilk the recipe calls for"
              value={inputs.cups}
              onChange={set("cups")}
              min="0"
              suffix="cups"
              hint="Anything from a splash to a batch of pancakes. Each method below is scaled to this amount."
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
                    id="method"
                    label="Preferred method"
                    value={inputs.method}
                    onChange={set("method")}
                    options={result.substitutes.map((s) => ({ value: s.key, label: s.label }))}
                    hint="Only changes which method the summary panel counts down. Every method stays listed with its own amounts."
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Yogurt and the thinned sour-cream mix are the richest swaps; vinegar or lemon juice in milk is the
                    closest to real buttermilk in both acidity and consistency.
                  </p>
                </div>
              )}
            </div>

            {hasErrors && (
              <ErrorNote>
                Enter an amount of buttermilk above zero cups. If it is over {fmt(MAX_AMOUNT, 0)} cups, check the
                quantity — that is a commercial batch.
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
              <div className="text-xs font-bold text-primary mb-1 uppercase tracking-wider">
                To stand in for {describeVolume(result.cups)} of buttermilk
              </div>
              <div className="text-3xl font-bold text-primary mb-1 tracking-tight">{chosen.headline}</div>
              <div className="text-sm text-muted-foreground font-medium">{chosen.label}</div>
            </div>

            <StatStrip
              items={[
                { label: "Buttermilk", value: describeVolume(result.cups) },
                { label: "Method", value: chosen.label.split(" ")[0], tone: "primary" },
                {
                  label: "Main measure",
                  value: chosen.components[0].display,
                  tone: "emerald",
                },
                { label: "Methods", value: String(result.substitutes.length) },
              ]}
            />

            <DetailTable rows={rows} />

            <SubstitutionTable rows={result.substitutes} heading="Every substitution, scaled to your amount" />

            <GuideCard title="What buttermilk actually does in a recipe">
              <p className="text-[13px] text-muted-foreground">
                Buttermilk is cultured, so it is acidic — that acidity is doing real work. It reacts with baking soda to
                make bubbles, it tenderises gluten, and it adds a tang you can taste in biscuits and pancakes. A
                substitute that misses the acidity (plain milk, for example) leaves a flat, soapy-tasting bake.
              </p>
              <p className="mt-3 text-[13px] text-muted-foreground">
                That is why the most versatile swap is acid plus milk:{" "}
                <strong className="text-foreground">
                  1 tablespoon of lemon juice or white vinegar in enough milk to make a cup
                </strong>
                . It is not cultured, but the acid is there, and 5 minutes of standing thickens it slightly and sours the
                milk. Yogurt is the closest in flavour and body; the thinned sour-cream mix is the richest.
              </p>
              <p className="mt-3 text-[13px] text-muted-foreground">
                Two cautions. First, if the recipe leans on buttermilk for leavening (soda biscuits, soda bread), use a
                method that supplies acid or the rise will be weak. Second, homemade acidified milk does not keep — mix
                only what the recipe needs.
              </p>
            </GuideCard>

            <MethodCard
              verified={BAKING_SUBSTITUTION_CONSTANTS_VERIFIED}
              formula={
                <>
                  <p>
                    <strong>Acid + milk: acid = 1 tbsp per cup, milk = 1 cup − 1 tbsp</strong>
                  </p>
                  <p>
                    <strong>Yogurt: 1 cup per cup, straight swap</strong>
                  </p>
                  <p>
                    <strong>Cream of tartar: 1 cup milk + 1¼ – 1¾ tsp per cup</strong>
                  </p>
                </>
              }
              notes={[
                "Every amount in this calculator is scaled from a per-cup figure, so 2 cups of buttermilk asks for 2 tbsp of acid and 30 tbsp of milk.",
                "Sources differ on how long acidified milk should stand: the extension guidance and the tested kitchen reference both say 5 minutes, while King Arthur's page says 10–15. Five minutes is enough for the milk to thicken visibly.",
                "The cream-of-tartar range is given as a range by its source because it depends on how much acid the recipe needs; start at the low end.",
                "Do not use this as a buttermilk replacement in a recipe that also calls for baking soda and expects the two to react exactly — bottled cultured buttermilk is the safer choice there.",
                "This family never converts cups to grams for these swaps, because the volume of an acidified liquid is what the recipe was written against.",
              ]}
            />
          </div>
        </div>

        <div className="max-w-[1180px] mt-8">
          <AdPlaceholder className="mb-10" />
          {/* SEO article + FAQ slot — populated by the racira-seo-template pass. */}
          <PopularCalculators exclude="/calculator/buttermilk-substitution-calculator" />
        </div>
      </div>
    </>
  );
};

export default ButtermilkSubstitutionCalculator;
