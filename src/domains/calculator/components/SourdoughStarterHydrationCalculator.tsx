"use client";
import React, { useState } from "react";
import { RotateCcw, Printer, ChevronDown } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import AdPlaceholder from "@/components/AdPlaceholder";
import PopularCalculators from "@/components/PopularCalculators";
import { starterSplit, starterFeed, convertStarterHydration, toNum } from "./bakersPercentLogic";
import { STANDARD_STARTER_HYDRATION_PCT, BAKERS_PERCENT_CONSTANTS_VERIFIED } from "./bakersPercentConstants";
import { fmt, NumInput, SelectInput, SectionLabel, ModeToggle, DetailTable, StatStrip, GuideCard, MethodCard, ErrorNote } from "./bakersPercentInputs";

interface Inputs {
  mode: "feed" | "convert";
  targetTotalG: string;
  partsFlour: string;
  hydrationPct: string;
  starterTotalG: string;
  fromPct: string;
  toPct: string;
}

const DEFAULTS: Inputs = {
  mode: "feed",
  targetTotalG: "220",
  partsFlour: "5",
  hydrationPct: "100",
  starterTotalG: "100",
  fromPct: "100",
  toPct: "65",
};

interface FeedResult {
  seedG: number;
  flourG: number;
  waterG: number;
  totalG: number;
  freshAddedG: number;
  hydrationPct: number;
  ratioLabel: string;
  /** How much of the jar is fresh flour and water rather than carried-over starter. */
  freshSharePct: number;
}

interface ConvertResult {
  flourG: number;
  fromWaterG: number;
  toWaterG: number;
  waterDeltaG: number;
  flourToAddG: number;
  totalViaWaterG: number;
  totalViaFlourG: number;
}

function calculateFeed(i: Inputs): FeedResult {
  const f = starterFeed({
    targetTotalG: toNum(i.targetTotalG),
    partsFlour: toNum(i.partsFlour),
    hydrationPct: toNum(i.hydrationPct),
  });
  return {
    seedG: f.seedG,
    flourG: f.flourG,
    waterG: f.waterG,
    totalG: f.totalG,
    freshAddedG: f.freshAddedG,
    hydrationPct: f.hydrationPct,
    ratioLabel: f.ratioLabel,
    freshSharePct: f.totalG > 0 ? (f.freshAddedG / f.totalG) * 100 : 0,
  };
}

function calculateConvert(i: Inputs): ConvertResult {
  const total = toNum(i.starterTotalG);
  const c = convertStarterHydration(total, toNum(i.fromPct), toNum(i.toPct));
  return {
    flourG: c.flourG,
    fromWaterG: c.fromWaterG,
    toWaterG: c.toWaterG,
    waterDeltaG: c.waterDeltaG,
    flourToAddG: c.flourToAddG,
    totalViaWaterG: total + (c.waterDeltaG > 0 ? c.waterDeltaG : 0),
    totalViaFlourG: total + c.flourToAddG,
  };
}

const RATIO_OPTIONS = [
  { value: "1", label: "1 : 1 : 1 — daily refresh" },
  { value: "2", label: "1 : 2 : 2 — moderate" },
  { value: "3", label: "1 : 3 : 3" },
  { value: "5", label: "1 : 5 : 5 — fridge / infrequent" },
  { value: "10", label: "1 : 10 : 10 — very slow" },
];

const SourdoughStarterHydrationCalculator = () => {
  const [inputs, setInputs] = useState<Inputs>(DEFAULTS);
  const [feed, setFeed] = useState<FeedResult>(() => calculateFeed(DEFAULTS));
  const [conv, setConv] = useState<ConvertResult>(() => calculateConvert(DEFAULTS));
  const [showAdvanced, setShowAdvanced] = useState(false);
  const set = (k: keyof Inputs) => (v: string) => setInputs((prev) => ({ ...prev, [k]: v }));

  const hydrationPct = toNum(inputs.hydrationPct);
  const targetTotalG = toNum(inputs.targetTotalG);
  const starterTotalG = toNum(inputs.starterTotalG);
  const hasErrors =
    inputs.mode === "feed"
      ? targetTotalG <= 0 || targetTotalG > 50000 || hydrationPct < 0 || hydrationPct > 300
      : starterTotalG <= 0 || starterTotalG > 50000;

  const handleCalculate = () => {
    if (hasErrors) return;
    if (inputs.mode === "feed") setFeed(calculateFeed(inputs));
    else setConv(calculateConvert(inputs));
  };
  const reset = () => {
    setInputs(DEFAULTS);
    setFeed(calculateFeed(DEFAULTS));
    setConv(calculateConvert(DEFAULTS));
    setShowAdvanced(false);
  };
  const handlePrint = () => window.print();

  const split = starterSplit(inputs.mode === "feed" ? feed.totalG : starterTotalG, inputs.mode === "feed" ? feed.hydrationPct : toNum(inputs.fromPct));

  const feedRows = [
    { label: "Carried-over starter (seed)", value: `${fmt(feed.seedG, 1)} g` },
    { label: "Fresh flour to add", value: `${fmt(feed.flourG, 1)} g`, highlight: true },
    { label: `Water to add (${fmt(feed.hydrationPct, 0)}% hydration)`, value: `${fmt(feed.waterG, 1)} g · ${fmt(feed.waterG, 0)} ml` },
    { label: "Fresh flour + water", value: `${fmt(feed.freshAddedG, 1)} g` },
    { label: "Total after feeding", value: `${fmt(feed.totalG, 1)} g`, total: true },
  ];

  const convertRows = [
    { label: "Flour in the starter", value: `${fmt(conv.flourG, 2)} g` },
    { label: `Water at ${fmt(toNum(inputs.fromPct), 0)}%`, value: `${fmt(conv.fromWaterG, 2)} g` },
    { label: `Water at ${fmt(toNum(inputs.toPct), 0)}%`, value: `${fmt(conv.toWaterG, 2)} g`, highlight: true },
    {
      label: conv.waterDeltaG >= 0 ? "Water to add" : "Water to pour off",
      value: `${fmt(Math.abs(conv.waterDeltaG), 2)} g`,
    },
    { label: "Or add this much flour instead", value: conv.flourToAddG > 0 ? `${fmt(conv.flourToAddG, 2)} g` : "—" },
  ];

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Calculators", href: "/calculator" },
          { label: "Everyday Life", href: "/calculator#everyday-life" },
          { label: "Sourdough Starter Hydration Calculator" },
        ]}
      />
      <div className="racira-page-container py-4">
        <h1 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight text-foreground">
          Sourdough Starter Hydration Calculator
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-[460px_1fr] gap-6 items-start max-w-[1180px]">
          <div className="card-calculator flex flex-col gap-4 !p-4 shadow-sm border border-border bg-card">
            <SectionLabel>What are you doing?</SectionLabel>
            <ModeToggle
              value={inputs.mode}
              onChange={set("mode")}
              options={[
                { value: "feed", label: "Feed the starter" },
                { value: "convert", label: "Change its hydration" },
              ]}
            />

            {inputs.mode === "feed" ? (
              <>
                <NumInput
                  id="target-total"
                  label="Starter you want after feeding"
                  value={inputs.targetTotalG}
                  onChange={set("targetTotalG")}
                  min="0"
                  suffix="g"
                />
                <NumInput
                  id="hydration"
                  label="Starter hydration"
                  value={inputs.hydrationPct}
                  onChange={set("hydrationPct")}
                  min="0"
                  suffix="%"
                  hint="100% means equal weights of flour and water — the usual default."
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
                        id="ratio"
                        label="Feeding ratio (seed : flour : water)"
                        value={inputs.partsFlour}
                        onChange={set("partsFlour")}
                        options={RATIO_OPTIONS}
                        hint="Bigger feeds dilute the acids and slow the rise; smaller feeds are used for a daily refresh."
                      />
                      <p className="text-[11px] text-muted-foreground">
                        The water parts follow your hydration figure, so a 1:5 ratio at 100% hydration is 1 : 5 : 5 and the same
                        ratio at 65% is 1 : 5 : 3.25.
                      </p>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <NumInput
                  id="starter-total"
                  label="Starter you have"
                  value={inputs.starterTotalG}
                  onChange={set("starterTotalG")}
                  min="0"
                  suffix="g"
                />
                <div className="grid grid-cols-2 gap-3">
                  <NumInput id="from-pct" label="Current hydration" value={inputs.fromPct} onChange={set("fromPct")} min="0" suffix="%" />
                  <NumInput id="to-pct" label="Target hydration" value={inputs.toPct} onChange={set("toPct")} min="0" suffix="%" />
                </div>
              </>
            )}

            {hasErrors && (
              <ErrorNote>
                {inputs.mode === "feed"
                  ? "Enter a target starter weight above zero and a hydration between 0% and 300%."
                  : "Enter a starter weight above zero (under 50 kg)."}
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
              <div className="text-xs font-bold text-primary mb-1 uppercase tracking-wider">
                {inputs.mode === "feed" ? "Feed it" : "Water to adjust"}
              </div>
              <div className="text-4xl font-bold text-primary mb-1 tracking-tight">
                {inputs.mode === "feed"
                  ? `${fmt(feed.flourG, 0)} + ${fmt(feed.waterG, 0)} g`
                  : `${fmt(Math.abs(conv.waterDeltaG), 1)} g`}
              </div>
              <div className="text-sm text-muted-foreground font-medium">
                {inputs.mode === "feed"
                  ? `flour + water, keeping ${fmt(feed.seedG, 0)} g of starter (${feed.ratioLabel})`
                  : `${conv.waterDeltaG >= 0 ? "add" : "pour off"} to move ${fmt(starterTotalG, 0)} g from ${fmt(toNum(inputs.fromPct), 0)}% to ${fmt(toNum(inputs.toPct), 0)}% hydration`}
              </div>
            </div>

            <StatStrip
              items={
                inputs.mode === "feed"
                  ? [
                      { label: "Seed", value: `${fmt(feed.seedG, 1)} g` },
                      { label: "Flour", value: `${fmt(feed.flourG, 1)} g`, tone: "primary" },
                      { label: "Water", value: `${fmt(feed.waterG, 1)} g`, tone: "emerald" },
                      { label: "Total", value: `${fmt(feed.totalG, 1)} g` },
                    ]
                  : [
                      { label: "Flour", value: `${fmt(conv.flourG, 1)} g` },
                      { label: "Water now", value: `${fmt(conv.fromWaterG, 1)} g` },
                      { label: "Water target", value: `${fmt(conv.toWaterG, 1)} g`, tone: "primary" },
                    ]
              }
            />

            <DetailTable rows={inputs.mode === "feed" ? feedRows : convertRows} />

            <GuideCard title="What the starter is really made of">
              <p className="text-[13px] text-muted-foreground">
                {fmt(split.totalG, 0)} g of starter at {fmt(split.hydrationPct, 0)}% hydration is{" "}
                <strong className="text-foreground">{fmt(split.flourG, 1)} g</strong> of flour and{" "}
                <strong className="text-foreground">{fmt(split.waterG, 1)} g</strong> of water.
                {inputs.mode === "feed"
                  ? ` Only ${fmt(feed.freshSharePct, 0)}% of the jar after feeding is fresh flour and water — the rest is the culture you carried over.`
                  : ""}
              </p>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
                {[
                  { pct: 50, note: "Stiff levain — firmer, slower, more lactic" },
                  { pct: 65, note: "Firm starter used in some bakery formulas" },
                  { pct: 100, note: "The everyday standard — equal weights" },
                  { pct: 125, note: "Liquid starter, faster and more acetic" },
                ].map((row) => (
                  <div key={row.pct} className={`text-[11px] ${Math.abs(row.pct - toNum(inputs.mode === "feed" ? inputs.hydrationPct : inputs.fromPct)) < 8 ? "text-primary font-bold" : "text-muted-foreground"}`}>
                    <span className="font-bold">{row.pct}%</span> — {row.note}
                  </div>
                ))}
              </div>
            </GuideCard>

            {inputs.mode === "convert" && (
              <div className="rounded-xl border border-border bg-card p-4">
                <h3 className="text-sm font-bold text-foreground mb-1">Two ways to hit the target</h3>
                <p className="text-[13px] text-muted-foreground">
                  {conv.waterDeltaG >= 0 ? (
                    <>
                      Stir in <strong className="text-foreground">{fmt(conv.waterDeltaG, 2)} g</strong> of water and the starter
                      becomes {fmt(conv.totalViaWaterG, 2)} g at {fmt(toNum(inputs.toPct), 0)}% hydration.
                    </>
                  ) : (
                    <>
                      Either pour off <strong className="text-foreground">{fmt(Math.abs(conv.waterDeltaG), 2)} g</strong> of
                      water, or — the better route — work in{" "}
                      <strong className="text-foreground">{fmt(conv.flourToAddG, 2)} g</strong> of fresh flour to reach{" "}
                      {fmt(conv.totalViaFlourG, 2)} g at {fmt(toNum(inputs.toPct), 0)}% hydration.
                    </>
                  )}{" "}
                  Feeding it forward at the new hydration is usually safer than draining water off a live culture.
                </p>
              </div>
            )}

            <MethodCard
              verified={BAKERS_PERCENT_CONSTANTS_VERIFIED}
              formula={
                <>
                  <p>
                    <strong>Flour in a starter = starter weight ÷ (1 + hydration ÷ 100)</strong>
                  </p>
                  <p>
                    <strong>Seed for a target = target weight ÷ (1 + flour parts + water parts)</strong>
                  </p>
                  <p>
                    <strong>Water parts = flour parts × hydration ÷ 100</strong>
                  </p>
                </>
              }
              notes={[
                "Starter hydration is baker's percentage applied to the starter itself: the flour in the jar is 100%, and the water is a percentage of that flour.",
                "A 1:5:5 feed means one part carried-over starter to five parts fresh flour and five parts water, all by weight.",
                "Discarding before a feed is what keeps a ratio meaningful — if you never discard, the old starter starves and the ratio stops being the thing that controls the ferment.",
                "A 100% starter is the default in most formulas; if a recipe assumes 100% and yours runs at 65%, the dough it makes will be noticeably stiffer.",
              ]}
            />
          </div>
        </div>

        <div className="max-w-[1180px] mt-8">
          <AdPlaceholder className="mb-10" />
          {/* SEO article + FAQ slot — populated by the racira-seo-template pass. */}
          <PopularCalculators exclude="/calculator/sourdough-starter-hydration-calculator" />
        </div>
      </div>
    </>
  );
};

export default SourdoughStarterHydrationCalculator;
