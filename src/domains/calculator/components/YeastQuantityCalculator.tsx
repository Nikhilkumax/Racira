"use client";
import React, { useState } from "react";
import { RotateCcw, Printer, ChevronDown } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import AdPlaceholder from "@/components/AdPlaceholder";
import PopularCalculators from "@/components/PopularCalculators";
import { ratio, toNum, trim, type YeastKind } from "./bakersPercentLogic";
import { YEAST_PCT_STYLES, INSTANT_YEAST_G_PER_TEASPOON, BAKERS_PERCENT_CONSTANTS_VERIFIED } from "./bakersPercentConstants";
import { fmt, NumInput, SelectInput, SectionLabel, ModeToggle, DetailTable, StatStrip, GuideCard, MethodCard, ErrorNote } from "./bakersPercentInputs";

const FRESH_FACTOR: Record<YeastKind, number> = { fresh: 1, activeDry: 0.4, instant: 0.33 };

/** g of `to` per 1 g of `from`, chained through the fresh equivalent. */
const factor = (from: YeastKind, to: YeastKind) => ratio(FRESH_FACTOR[to], FRESH_FACTOR[from]);

interface Inputs {
  mode: "dose" | "convert";
  flourG: string;
  styleKey: string;
  yeastPct: string;
  amountG: string;
  fromKind: YeastKind;
  toKind: YeastKind;
  /** Advanced: share of the flour fermented in a pre-ferment. */
  preFermentSharePct: string;
  preFermentYeastPct: string;
}

const DEFAULTS: Inputs = {
  mode: "dose",
  flourG: "1000",
  styleKey: "straight",
  yeastPct: "1",
  amountG: "7",
  fromKind: "instant",
  toKind: "activeDry",
  preFermentSharePct: "0",
  preFermentYeastPct: "0.2",
};

const styleOptions = YEAST_PCT_STYLES.map((s) => ({
  value: s.key,
  label: `${s.label} (${s.low}–${s.high}% of flour)`,
}));

interface DoseResult {
  flourG: number;
  yeastPct: number;
  yeastG: number;
  instantG: number;
  activeDryG: number;
  freshG: number;
  instantTsp: number;
  packets: number;
  preFermentFlourG: number;
  preFermentYeastG: number;
  finalDoughYeastG: number;
}

interface ConvertResult {
  amountG: number;
  resultG: number;
  fromKind: YeastKind;
  toKind: YeastKind;
  asFreshG: number;
  asActiveDryG: number;
  asInstantG: number;
}

function calculateDose(i: Inputs): DoseResult {
  const flourG = toNum(i.flourG);
  const yeastPct = toNum(i.yeastPct);
  const yeastG = flourG * (yeastPct / 100);
  const instantG = yeastG * factor("instant", "instant");
  const preFermentFlourG = flourG * (toNum(i.preFermentSharePct) / 100);
  const rawPreYeast = preFermentFlourG * (toNum(i.preFermentYeastPct) / 100);
  const preFermentYeastG = Math.min(yeastG, rawPreYeast);
  return {
    flourG,
    yeastPct,
    yeastG,
    instantG,
    activeDryG: yeastG * factor("instant", "activeDry"),
    freshG: yeastG * factor("instant", "fresh"),
    instantTsp: ratio(instantG, INSTANT_YEAST_G_PER_TEASPOON),
    packets: ratio(instantG, 7),
    preFermentFlourG,
    preFermentYeastG,
    finalDoughYeastG: yeastG - preFermentYeastG,
  };
}

function calculateConvert(i: Inputs): ConvertResult {
  const amountG = toNum(i.amountG);
  return {
    amountG,
    resultG: amountG * factor(i.fromKind, i.toKind),
    fromKind: i.fromKind,
    toKind: i.toKind,
    asFreshG: amountG * factor(i.fromKind, "fresh"),
    asActiveDryG: amountG * factor(i.fromKind, "activeDry"),
    asInstantG: amountG * factor(i.fromKind, "instant"),
  };
}

const kindOptions = [
  { value: "instant", label: "Instant / rapid-rise" },
  { value: "activeDry", label: "Active dry" },
  { value: "fresh", label: "Fresh (cake)" },
];

const YeastQuantityCalculator = () => {
  const [inputs, setInputs] = useState<Inputs>(DEFAULTS);
  const [dose, setDose] = useState<DoseResult>(() => calculateDose(DEFAULTS));
  const [conv, setConv] = useState<ConvertResult>(() => calculateConvert(DEFAULTS));
  const [showAdvanced, setShowAdvanced] = useState(false);
  const set = (k: keyof Inputs) => (v: string) => setInputs((prev) => ({ ...prev, [k]: v }));

  const handleStyle = (key: string) => {
    const style = YEAST_PCT_STYLES.find((s) => s.key === key);
    const mid = style ? (style.low + style.high) / 2 : 1;
    setInputs((prev) => ({ ...prev, styleKey: key, yeastPct: trim(mid, 2) }));
  };

  const flourG = toNum(inputs.flourG);
  const yeastPct = toNum(inputs.yeastPct);
  const amountG = toNum(inputs.amountG);
  const style = YEAST_PCT_STYLES.find((s) => s.key === inputs.styleKey);
  const preShare = toNum(inputs.preFermentSharePct);

  const hasErrors =
    inputs.mode === "dose"
      ? flourG <= 0 || yeastPct < 0 || flourG > 100000 || preShare > 100
      : amountG <= 0 || amountG > 5000;

  const handleCalculate = () => {
    if (hasErrors) return;
    if (inputs.mode === "dose") setDose(calculateDose(inputs));
    else setConv(calculateConvert(inputs));
  };
  const reset = () => {
    setInputs(DEFAULTS);
    setDose(calculateDose(DEFAULTS));
    setConv(calculateConvert(DEFAULTS));
    setShowAdvanced(false);
  };
  const handlePrint = () => window.print();

  const inBand = style ? yeastPct >= style.low && yeastPct <= style.high : false;
  const active = inputs.mode === "dose" ? dose : conv;

  const doseRows = [
    { label: "Flour", value: `${fmt(dose.flourG)} g` },
    { label: `Yeast (${fmt(dose.yeastPct, 2)}% of flour)`, value: `${fmt(dose.yeastG, 2)} g`, highlight: true },
    { label: "Instant / rapid-rise equivalent", value: `${fmt(dose.instantG, 2)} g · ${fmt(dose.instantTsp, 2)} tsp` },
    { label: "Active dry equivalent", value: `${fmt(dose.activeDryG, 2)} g · ${fmt(dose.activeDryG / 3.1, 2)} tsp` },
    { label: "Fresh (cake) equivalent", value: `${fmt(dose.freshG, 2)} g` },
    { label: "Standard 7 g packets", value: fmt(dose.packets, 2) },
  ];

  const convRows = [
    { label: `You have (${kindLabel(conv.fromKind)})`, value: `${fmt(conv.amountG, 2)} g` },
    { label: `Use this much (${kindLabel(conv.toKind)})`, value: `${fmt(conv.resultG, 2)} g`, highlight: true },
    { label: "Fresh (cake) equivalent", value: `${fmt(conv.asFreshG, 2)} g` },
    { label: "Active dry equivalent", value: `${fmt(conv.asActiveDryG, 2)} g` },
    { label: "Instant equivalent", value: `${fmt(conv.asInstantG, 2)} g · ${fmt(conv.asInstantG / 3.1, 2)} tsp` },
  ];

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Calculators", href: "/calculator" },
          { label: "Everyday Life", href: "/calculator#everyday-life" },
          { label: "Yeast Quantity Calculator" },
        ]}
      />
      <div className="racira-page-container py-4">
        <h1 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight text-foreground">Yeast Quantity Calculator</h1>

        <div className="grid grid-cols-1 lg:grid-cols-[460px_1fr] gap-6 items-start max-w-[1180px]">
          <div className="card-calculator flex flex-col gap-4 !p-4 shadow-sm border border-border bg-card">
            <SectionLabel>What do you need?</SectionLabel>
            <ModeToggle
              value={inputs.mode}
              onChange={set("mode")}
              options={[
                { value: "dose", label: "Yeast for a batch" },
                { value: "convert", label: "Convert an amount" },
              ]}
            />

            {inputs.mode === "dose" ? (
              <>
                <NumInput
                  id="flour"
                  label="Total flour weight"
                  value={inputs.flourG}
                  onChange={set("flourG")}
                  min="0"
                  suffix="g"
                />
                <SelectInput
                  id="style"
                  label="Bread style"
                  value={inputs.styleKey}
                  onChange={handleStyle}
                  options={styleOptions}
                  hint={style?.note}
                />
                <NumInput
                  id="yeast-pct"
                  label="Yeast (instant, % of flour)"
                  value={inputs.yeastPct}
                  onChange={set("yeastPct")}
                  min="0"
                  suffix="%"
                  hint="Picking a bread style fills this in with the middle of its typical range."
                />
              </>
            ) : (
              <>
                <NumInput
                  id="amount"
                  label="Amount you have"
                  value={inputs.amountG}
                  onChange={set("amountG")}
                  min="0"
                  suffix="g"
                />
                <div className="grid grid-cols-2 gap-3">
                  <SelectInput id="from-kind" label="It is" value={inputs.fromKind} onChange={(v) => setInputs((p) => ({ ...p, fromKind: v as YeastKind }))} options={kindOptions} />
                  <SelectInput id="to-kind" label="Convert to" value={inputs.toKind} onChange={(v) => setInputs((p) => ({ ...p, toKind: v as YeastKind }))} options={kindOptions} />
                </div>
              </>
            )}

            {inputs.mode === "dose" && (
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
                      <NumInput
                        id="pre-share"
                        label="Pre-ferment share"
                        value={inputs.preFermentSharePct}
                        onChange={set("preFermentSharePct")}
                        min="0"
                        suffix="%"
                        hint="Share of the flour fermented ahead in a poolish or biga."
                      />
                      <NumInput
                        id="pre-yeast"
                        label="Pre-ferment yeast"
                        value={inputs.preFermentYeastPct}
                        onChange={set("preFermentYeastPct")}
                        min="0"
                        suffix="%"
                        hint="Of the pre-ferment's own flour weight."
                      />
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      With a pre-ferment, most of the yeast is carried in the pre-ferment and the final dough gets little or
                      none. Set the share to 0 for a straight dough.
                    </p>
                  </div>
                )}
              </div>
            )}

            {hasErrors && (
              <ErrorNote>
                {preShare > 100
                  ? "A pre-ferment share above 100% is not possible — it is a share of the flour."
                  : inputs.mode === "dose"
                  ? "Enter a flour weight above zero and a yeast percentage of zero or more."
                  : "Enter an amount above zero (and below 5 kg of yeast)."}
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
                {inputs.mode === "dose" ? "Yeast needed" : `Yeast to use (${kindLabel(conv.toKind)})`}
              </div>
              <div className="text-4xl font-bold text-primary mb-1 tracking-tight">
                {inputs.mode === "dose" ? `${fmt(dose.yeastG, 1)} g` : `${fmt(conv.resultG, 2)} g`}
              </div>
              <div className="text-sm text-muted-foreground font-medium">
                {inputs.mode === "dose"
                  ? `${fmt(dose.instantTsp, 2)} tsp instant yeast for ${fmt(dose.flourG)} g of flour`
                  : `from ${fmt(conv.amountG, 2)} g of ${kindLabel(conv.fromKind).toLowerCase()} yeast`}
              </div>
            </div>

            <StatStrip
              items={[
                { label: "Instant", value: `${fmt(active === dose ? dose.instantG : conv.asInstantG, 2)} g`, tone: "primary" },
                { label: "Active dry", value: `${fmt(active === dose ? dose.activeDryG : conv.asActiveDryG, 2)} g` },
                { label: "Fresh", value: `${fmt(active === dose ? dose.freshG : conv.asFreshG, 2)} g`, tone: "emerald" },
              ]}
            />

            <DetailTable rows={inputs.mode === "dose" ? doseRows : convRows} />

            {inputs.mode === "dose" && (
              <GuideCard title="Typical instant-yeast levels">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                  {YEAST_PCT_STYLES.map((s) => {
                    const isActive = s.key === inputs.styleKey;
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
                  Your {fmt(yeastPct, 2)}% of flour {inBand ? "sits inside" : "sits outside"} the{" "}
                  {style ? style.label.toLowerCase() : "selected"} band
                  {style ? ` (${style.low}–${style.high}%)` : ""}. Warmer dough, more sugar and longer ferments all change how
                  much yeast a dough wants — the percentage is the starting point, not a guarantee.
                </p>
              </GuideCard>
            )}

            {inputs.mode === "dose" && dose.preFermentFlourG > 0 && (
              <div className="rounded-xl border border-border bg-card p-4">
                <h3 className="text-sm font-bold text-foreground mb-1">Pre-ferment split</h3>
                <p className="text-[13px] text-muted-foreground">
                  {fmt(dose.preFermentFlourG)} g of flour ({fmt(toNum(inputs.preFermentSharePct), 0)}% of the batch) fermented ahead takes{" "}
                  <strong className="text-foreground">{fmt(dose.preFermentYeastG, 2)} g</strong> of yeast; the final dough gets{" "}
                  <strong className="text-foreground">{fmt(dose.finalDoughYeastG, 2)} g</strong>.
                </p>
              </div>
            )}

            <MethodCard
              verified={BAKERS_PERCENT_CONSTANTS_VERIFIED}
              formula={
                <>
                  <p>
                    <strong>Yeast = flour × yeast % ÷ 100</strong>
                  </p>
                  <p>
                    <strong>Equivalents:</strong> fresh × 0.4 = active dry · fresh × 0.33 = instant
                  </p>
                  <p>
                    <strong>Teaspoons:</strong> instant yeast is 3.1 g per level teaspoon (a 7 g packet is 2¼ tsp)
                  </p>
                </>
              }
              notes={[
                "Baker's percentage makes yeast dosage scale: 1% of flour weight is 5 g for 500 g of flour and 50 g for 5 kg.",
                "Instant and active dry yeast are close enough that many recipes substitute them 1:1 by weight; fresh yeast is about three times heavier for the same leavening power.",
                "Weigh yeast rather than spooning it. A level teaspoon of instant yeast is 3.1 g, so a heaped one can be more than double that.",
                "Salt slows fermentation, and sugar above roughly 10% of flour weight needs osmotolerant yeast — raise the percentage if the dough is sluggish.",
              ]}
            />
          </div>
        </div>

        <div className="max-w-[1180px] mt-8">
          <AdPlaceholder className="mb-10" />
          {/* SEO article + FAQ slot — populated by the racira-seo-template pass. */}
          <PopularCalculators exclude="/calculator/yeast-quantity-calculator" />
        </div>
      </div>
    </>
  );
};

function kindLabel(k: YeastKind): string {
  return k === "instant" ? "Instant yeast" : k === "activeDry" ? "Active dry yeast" : "Fresh yeast";
}

export default YeastQuantityCalculator;
