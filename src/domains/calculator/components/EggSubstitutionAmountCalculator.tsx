"use client";
import React, { useState } from "react";
import { RotateCcw, Printer, ChevronDown } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import AdPlaceholder from "@/components/AdPlaceholder";
import PopularCalculators from "@/components/PopularCalculators";
import { eggPlan, toNum, fmt, MAX_AMOUNT } from "./bakingSubstitutionLogic";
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
  eggs: string;
  prefer: string;
}

const DEFAULTS: Inputs = { eggs: "3", prefer: "flax" };

const EggSubstitutionAmountCalculator = () => {
  const [inputs, setInputs] = useState<Inputs>(DEFAULTS);
  const [result, setResult] = useState(() => eggPlan(toNum(DEFAULTS.eggs)));
  const [showAdvanced, setShowAdvanced] = useState(false);
  const set = (k: keyof Inputs) => (v: string) => setInputs((prev) => ({ ...prev, [k]: v }));

  const eggs = Math.round(toNum(inputs.eggs));
  const hasErrors = eggs <= 0 || eggs > MAX_AMOUNT;

  const calculate = () => {
    if (hasErrors) return;
    setResult(eggPlan(eggs));
  };
  const reset = () => {
    setInputs(DEFAULTS);
    setResult(eggPlan(toNum(DEFAULTS.eggs)));
    setShowAdvanced(false);
  };

  const chosen = result.substitutes.find((s) => s.key === inputs.prefer) ?? result.substitutes[0];

  const rows = [
    { label: "Eggs the recipe calls for", value: `${result.eggs} large egg${result.eggs === 1 ? "" : "s"}` },
    { label: "Preferred substitute", value: chosen.label, highlight: true },
    ...chosen.components.map((c) => ({ label: c.name, value: c.display, note: c.note })),
    { label: "Best for", value: chosen.bestFor ?? "—" },
  ];

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Calculators", href: "/calculator" },
          { label: "Everyday Life", href: "/calculator#everyday-life" },
          { label: "Egg Substitution Amount Calculator" },
        ]}
      />
      <div className="racira-page-container py-4">
        <h1 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight text-foreground">
          Egg Substitution Amount Calculator
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-[460px_1fr] gap-6 items-start max-w-[1180px]">
          <div className="card-calculator flex flex-col gap-4 !p-4 shadow-sm border border-border bg-card">
            <SectionLabel>How many eggs are you replacing?</SectionLabel>

            <NumInput
              id="eggs"
              label="Eggs the recipe calls for"
              value={inputs.eggs}
              onChange={set("eggs")}
              min="0"
              step="1"
              suffix="eggs"
              hint="Count large eggs — the standard 46 g egg white plus 17 g yolk that every published swap is written against."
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
                    id="prefer"
                    label="Preferred substitute"
                    value={inputs.prefer}
                    onChange={set("prefer")}
                    options={result.substitutes.map((s) => ({ value: s.key, label: s.label }))}
                    hint="Only changes which method the summary panel counts down — every option stays listed with its own amounts."
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Flax and chia bind and add a slight nutty or speckled texture. Purées add moisture. Aquafaba is the only
                    one that whips, so it is the one to reach for when the recipe needs air.
                  </p>
                </div>
              )}
            </div>

            {hasErrors && (
              <ErrorNote>
                Enter a whole number of eggs above zero. Above {fmt(MAX_AMOUNT, 0)} eggs, check the quantity — commercial
                bakeries do not convert this way.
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
                To replace {result.eggs} large egg{result.eggs === 1 ? "" : "s"} with {chosen.label.toLowerCase()}
              </div>
              <div className="text-3xl font-bold text-primary mb-1 tracking-tight">{chosen.headline}</div>
              <div className="text-sm text-muted-foreground font-medium">
                {chosen.bestFor ? `Best for: ${chosen.bestFor}` : chosen.note}
              </div>
            </div>

            <StatStrip
              items={[
                { label: "Eggs", value: String(result.eggs) },
                { label: "Substitute", value: chosen.label.split(" ")[0], tone: "primary" },
                { label: "Amount", value: chosen.components[0].display, tone: "emerald" },
                { label: "Options", value: String(result.substitutes.length) },
              ]}
            />

            <DetailTable rows={rows} />

            <SubstitutionTable rows={result.substitutes} heading="Every substitution, scaled to your egg count" />

            <GuideCard title="An egg is four ingredients doing four jobs">
              <p className="text-[13px] text-muted-foreground">
                One large egg is roughly 46 g of white and 17 g of yolk, and between them they bind, add moisture,
                emulsify fat into the batter, and — in the white — trap the air that makes a cake rise. No single
                substitute does all four. That is why the honest advice is to pick the swap that matches the job the egg
                was doing.
              </p>
              <p className="mt-3 text-[13px] text-muted-foreground">
                If the egg was holding things together — pancakes, muffins, quick breads, cookies — a{" "}
                <strong className="text-foreground">ground flaxseed or chia gel</strong> works well. If it was adding
                moisture to a brownie or a banana bread, a <strong className="text-foreground">mashed banana or
                applesauce</strong> is the better fit, and both add sweetness, so consider trimming the sugar. If the
                egg white was the point — meringue, macaron, mousse, soufflé — only{" "}
                <strong className="text-foreground">aquafaba</strong> is really an option, and it needs whipping.
              </p>
              <p className="mt-3 text-[13px] text-muted-foreground">
                Where a recipe leans on more than two or three eggs for structure, no substitute is convincing. Reduce
                the batch or choose a different recipe rather than converting it.
              </p>
            </GuideCard>

            <MethodCard
              verified={BAKING_SUBSTITUTION_CONSTANTS_VERIFIED}
              formula={
                <>
                  <p>
                    <strong>Flax or chia: 1 tbsp seed + 3 tbsp water per egg</strong>
                  </p>
                  <p>
                    <strong>Banana or applesauce: ¼ cup per egg</strong>
                  </p>
                  <p>
                    <strong>Aquafaba: 3–4 tbsp per egg</strong>
                  </p>
                </>
              }
              notes={[
                "All amounts are per large egg and scale linearly, so 3 eggs need 3 tbsp of flax meal and 9 tbsp of water.",
                "Flax and chia gels need 5 to 10 minutes to thicken before they go into the batter — the flaxseed page and the extension guidance agree on this.",
                "The commercial egg replacer figure is specifically for Bob's Red Mill Gluten Free Egg Replacer: 1 tbsp of powder plus 2 tbsp of water per egg, rested 1 minute. The same brand's vegetarian replacer uses 3 tbsp of water, so read the tub before you assume a ratio.",
                "Aquafaba is the liquid from a can of chickpeas — unsalted if you can find it, because the salt comes along with the liquid.",
                "Eggs are counted, not weighed: the figure is a whole number because every published swap is written per large egg.",
                "Eggs are also a food-safety ingredient. None of these swaps changes a recipe's storage or refrigeration requirements.",
              ]}
            />
          </div>
        </div>

        <div className="max-w-[1180px] mt-8">
          <AdPlaceholder className="mb-10" />
          {/* SEO article + FAQ slot — populated by the racira-seo-template pass. */}
          <PopularCalculators exclude="/calculator/egg-substitution-amount-calculator" />
        </div>
      </div>
    </>
  );
};

export default EggSubstitutionAmountCalculator;
