"use client";
import React, { useState } from "react";
import { RotateCcw, Printer, ChevronDown } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import AdPlaceholder from "@/components/AdPlaceholder";
import PopularCalculators from "@/components/PopularCalculators";
import { sugarToHoney, toNum, trim, fmt, describeVolume, niceAmount, MAX_AMOUNT } from "./bakingSubstitutionLogic";
import {
  HONEY_PER_CUP_SUGAR,
  HONEY_LIQUID_REDUCTION_CUP_PER_CUP,
  HONEY_SODA_TSP_PER_CUP,
  HONEY_OVEN_DROP_F,
  BAKING_SUBSTITUTION_CONSTANTS_VERIFIED,
} from "./bakingSubstitutionConstants";
import {
  NumInput,
  SectionLabel,
  ModeToggle,
  DetailTable,
  StatStrip,
  GuideCard,
  MethodCard,
  ErrorNote,
  WarningList,
} from "./bakingSubstitutionInputs";

interface Inputs {
  cupsSugar: string;
  oven: string;
  ovenScale: "F" | "C";
}

const DEFAULTS: Inputs = { cupsSugar: "1", oven: "350", ovenScale: "F" };

const SugarToHoneyBakingSubstitutionCalculator = () => {
  const [inputs, setInputs] = useState<Inputs>(DEFAULTS);
  const [result, setResult] = useState(() =>
    sugarToHoney(toNum(DEFAULTS.cupsSugar), toNum(DEFAULTS.oven)),
  );
  const [showAdvanced, setShowAdvanced] = useState(false);
  const set = (k: keyof Inputs) => (v: string) => setInputs((prev) => ({ ...prev, [k]: v }));

  const cupsSugar = toNum(inputs.cupsSugar);
  const hasErrors = cupsSugar <= 0 || cupsSugar > MAX_AMOUNT;

  /** The engine works in °F; Celsius users get the same 25 °F drop, shown in °C. */
  const ovenF = inputs.ovenScale === "F" ? toNum(inputs.oven) : toNum(inputs.oven) * 1.8 + 32;
  const dropC = HONEY_OVEN_DROP_F / 1.8;

  const calculate = () => {
    if (hasErrors) return;
    setResult(sugarToHoney(cupsSugar, ovenF));
  };
  const reset = () => {
    setInputs(DEFAULTS);
    setResult(sugarToHoney(toNum(DEFAULTS.cupsSugar), toNum(DEFAULTS.oven)));
    setShowAdvanced(false);
  };

  const ovenOutDisplay = result.hasOven
    ? inputs.ovenScale === "F"
      ? `${fmt(result.ovenTo, 0)} °F`
      : `${fmt((result.ovenTo - 32) / 1.8, 0)} °C`
    : "—";

  const rows = [
    { label: "Sugar the recipe calls for", value: describeVolume(result.sugarCups) },
    { label: "Honey to use", value: result.honeyDisplay, highlight: true },
    { label: "Honey in tablespoons", value: `${trim(result.honeyTbsp, 2)} tbsp` },
    {
      label: "Reduce the recipe's other liquid by",
      value: result.liquidReductionDisplay,
      note: `${trim(result.liquidReductionTbsp, 2)} tbsp — take it off the milk, water or juice, not the fat.`,
    },
    {
      label: "Add baking soda",
      value: result.sodaDisplay,
      note: "Honey is acidic — about pH 3.7 to 4.2 — so this neutralises it.",
    },
    {
      label: "Set the oven to",
      value: result.hasOven ? ovenOutDisplay : "—",
      note: result.hasOven
        ? `That is ${HONEY_OVEN_DROP_F} degrees below your usual setting, which slows browning.`
        : "Enter your usual oven setting to get the adjusted figure.",
    },
  ];

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Calculators", href: "/calculator" },
          { label: "Everyday Life", href: "/calculator#everyday-life" },
          { label: "Sugar to Honey Baking Substitution Calculator" },
        ]}
      />
      <div className="racira-page-container py-4">
        <h1 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight text-foreground">
          Sugar to Honey Baking Substitution Calculator
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-[460px_1fr] gap-6 items-start max-w-[1180px]">
          <div className="card-calculator flex flex-col gap-4 !p-4 shadow-sm border border-border bg-card">
            <SectionLabel>What are you replacing?</SectionLabel>

            <NumInput
              id="sugar-cups"
              label="Sugar the recipe calls for"
              value={inputs.cupsSugar}
              onChange={set("cupsSugar")}
              min="0"
              suffix="cups"
              hint="Add up every sugar in the recipe — white, brown and caster — before you enter it here."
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
                    id="oven"
                    label="Your usual oven setting"
                    value={inputs.oven}
                    onChange={set("oven")}
                    min="0"
                    suffix={inputs.ovenScale === "F" ? "°F" : "°C"}
                    hint="Honey browns and burns sooner, so the setting comes down a step."
                  />
                  <ModeToggle
                    value={inputs.ovenScale}
                    onChange={set("ovenScale")}
                    options={[
                      { value: "F", label: "Fahrenheit" },
                      { value: "C", label: "Celsius" },
                    ]}
                  />
                  <p className="text-[11px] text-muted-foreground">
                    The adjustment is a fixed {HONEY_OVEN_DROP_F} °F drop (about {trim(dropC, 0)} °C) — the sources state it
                    in Fahrenheit, so the Celsius figure is that same drop converted.
                  </p>
                </div>
              )}
            </div>

            {hasErrors && (
              <ErrorNote>
                Enter an amount of sugar above zero cups. Above {fmt(MAX_AMOUNT, 0)} cups, check that you have not included
                the flour as well.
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
              <div className="text-xs font-bold text-primary mb-1 uppercase tracking-wider">Honey instead of sugar</div>
              <div className="text-4xl font-bold text-primary mb-1 tracking-tight">{result.honeyDisplay}</div>
              <div className="text-sm text-muted-foreground font-medium">
                honey replaces {describeVolume(result.sugarCups)} of sugar — and cut {result.liquidReductionDisplay} of liquid
                to compensate
              </div>
            </div>

            <StatStrip
              items={[
                { label: "Honey", value: result.honeyDisplay, tone: "primary" },
                { label: "Less liquid", value: result.liquidReductionDisplay, tone: "emerald" },
                { label: "Baking soda", value: result.sodaDisplay },
                { label: "Oven", value: result.hasOven ? ovenOutDisplay : "—" },
              ]}
            />

            <DetailTable rows={rows} />

            <WarningList items={result.warnings} />

            <GuideCard title="Honey is not just a sweeter sugar">
              <p className="text-[13px] text-muted-foreground">
                Honey is hygroscopic — it grabs and holds water — so bakes made with it stay moist for days. It is also
                noticeably sweeter than sugar, which is why the rule of thumb is{" "}
                <strong className="text-foreground">
                  {niceAmount(HONEY_PER_CUP_SUGAR)} cup of honey for every 1 cup of sugar
                </strong>{" "}
                rather than the same amount. And because honey is a liquid where sugar was a solid, it adds water of its
                own: take {niceAmount(HONEY_LIQUID_REDUCTION_CUP_PER_CUP)} cup of other liquid out of the recipe for every
                cup of honey you use.
              </p>
              <p className="mt-3 text-[13px] text-muted-foreground">
                The acidity is the part bakers forget. Honey sits around pH 3.7 to 4.2 while sugar is neutral, so it needs
                a little baking soda to balance it — {niceAmount(HONEY_SODA_TSP_PER_CUP)} tsp per cup of honey. Skip it and
                the crumb can taste flat or slightly sour.
              </p>
              <p className="mt-3 text-[13px] text-muted-foreground">
                Finally, honey browns fast. Drop the oven by {HONEY_OVEN_DROP_F} degrees and start checking for doneness
                earlier than the recipe says. Measure honey in a cup you have wiped with a little oil or water first, or
                you will lose a tablespoon of it to the side of the jug.
              </p>
            </GuideCard>

            <MethodCard
              verified={BAKING_SUBSTITUTION_CONSTANTS_VERIFIED}
              formula={
                <>
                  <p>
                    <strong>Honey = sugar × {HONEY_PER_CUP_SUGAR}</strong>
                  </p>
                  <p>
                    <strong>Reduce other liquid by honey × {HONEY_LIQUID_REDUCTION_CUP_PER_CUP} cup</strong>
                  </p>
                  <p>
                    <strong>Baking soda = honey × {HONEY_SODA_TSP_PER_CUP} tsp</strong>
                  </p>
                </>
              }
              notes={[
                "The ¾-cup ratio is a sweetness rule of thumb, not a chemical equivalence — if the sugar was doing structural work (a meringue, a caramel, a crisp cookie), do not substitute at all.",
                "The liquid reduction is ¼ cup per cup of honey, so a recipe using ¾ cup of honey gives up 3 tbsp of milk, water or juice.",
                "The baking-soda figure is the one number here on which the sources disagree most: ½ tsp per cup of honey is the figure from the extension guidance used here, while other guidance suggests ¼ tsp or just a pinch. Half a teaspoon is a safe starting point.",
                "Brown sugar to honey is not a straight swap — brown sugar already carries molasses and its own moisture, so reduce the other liquid a little further.",
                "These adjustments apply to baked goods. For sauces, dressings and drinks, honey swaps in to taste with no arithmetic at all.",
              ]}
            />
          </div>
        </div>

        <div className="max-w-[1180px] mt-8">
          <AdPlaceholder className="mb-10" />
          {/* SEO article + FAQ slot — populated by the racira-seo-template pass. */}
          <PopularCalculators exclude="/calculator/sugar-to-honey-baking-substitution-calculator" />
        </div>
      </div>
    </>
  );
};

export default SugarToHoneyBakingSubstitutionCalculator;
