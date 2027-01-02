"use client";
import { useState } from "react";
import { readCalculatorNumber } from "../lib/read-number";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";
import PopularCalculators from "@/components/PopularCalculators";
import { RotateCcw, Calculator } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";

const fmt = (n: number, d = 2) => n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

function bondPrice(face: number, coupon: number, periods: number, rate: number) {
  if (rate === 0) return face + coupon * periods;
  const discountedExponent = -periods * Math.log1p(rate);
  return face * Math.exp(discountedExponent) + (coupon === 0 ? 0 : coupon * -Math.expm1(discountedExponent) / rate);
}

export function calculateYieldToMaturity(price: number, face: number, couponPercent: number, years: number, frequency: number) {
  if (![price, face].every(value => Number.isFinite(value) && value >= 0.01 && value <= 1e9) ||
      !Number.isFinite(couponPercent) || couponPercent < 0 || couponPercent > 100 ||
      ![1, 2, 4, 12].includes(frequency) || !Number.isFinite(years) || years < 1 / frequency || years > 100) return null;
  const exactPeriods = years * frequency;
  const periods = Math.round(exactPeriods);
  if (Math.abs(exactPeriods - periods) > 1e-8) return null;
  const annualCoupon = face * couponPercent / 100;
  const coupon = annualCoupon / frequency;
  let low = -0.99999999;
  let high = 1;
  while (bondPrice(face, coupon, periods, high) > price) high *= 2;
  if (bondPrice(face, coupon, periods, low) < price) return null;
  for (let i = 0; i < 140; i++) {
    const middle = (low + high) / 2;
    if (bondPrice(face, coupon, periods, middle) > price) low = middle;
    else high = middle;
  }
  const periodicYield = (low + high) / 2;
  const ytmPercent = frequency * periodicYield * 100;
  const step = Math.max(0.5, Math.abs(ytmPercent) / 50);
  const chartData = Array.from({ length: 21 }, (_, i) => {
    const ytm = ytmPercent + (i - 10) * step;
    const rate = ytm / 100 / frequency;
    return { ytm, price: rate > -1 ? bondPrice(face, coupon, periods, rate) : NaN };
  }).filter(point => Number.isFinite(point.price) && point.price <= 1e12);
  return {
    ytmPercent, currentYield: annualCoupon / price * 100, annualCoupon, couponPayment: coupon,
    P: price, FV: face, Y: years, FREQ: frequency, n: periods, premium: face - price, couponPercent, chartData,
  };
}

const YieldToMaturityCalculator = () => {
  const DEFAULTS = { price: "950", face: "1000", couponRate: "6", years: "10", frequency: "2" };
  const [price, setPrice] = useState(DEFAULTS.price);
  const [face, setFace] = useState(DEFAULTS.face);
  const [couponRate, setCouponRate] = useState(DEFAULTS.couponRate);
  const [years, setYears] = useState(DEFAULTS.years);
  const [frequency, setFrequency] = useState(DEFAULTS.frequency);
  const [result, setResult] = useState(() => calculateYieldToMaturity(950, 1000, 6, 10, 2));

  const calculate = (pr = price, fv = face, cr = couponRate, yr = years, fr = frequency) => {
    setResult(calculateYieldToMaturity(readCalculatorNumber(pr), readCalculatorNumber(fv),
      readCalculatorNumber(cr), readCalculatorNumber(yr), readCalculatorNumber(fr)));
  };

  const reset = () => { setPrice(DEFAULTS.price); setFace(DEFAULTS.face); setCouponRate(DEFAULTS.couponRate); setYears(DEFAULTS.years); setFrequency(DEFAULTS.frequency); calculate(DEFAULTS.price, DEFAULTS.face, DEFAULTS.couponRate, DEFAULTS.years, DEFAULTS.frequency); };


  return (
    <>
      <div className="racira-page-container py-4">
        <div className="grid grid-cols-1 lg:grid-cols-[460px_minmax(0,1fr)] gap-6 items-start">
          <div className="card-calculator flex flex-col gap-5 !p-6 border border-border bg-card">
            <div>
              <label className="text-base font-medium block mb-1.5">Current Market Price</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
                <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} className="h-10 w-full pl-7 pr-3 text-lg rounded-md border border-input bg-background focus:ring-2 focus:ring-primary/20 outline-none transition-all" placeholder="950" min="1" />
              </div>
            </div>
            <div>
              <label className="text-base font-medium block mb-1.5">Face Value (Par Value)</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
                <input type="number" value={face} onChange={(e) => setFace(e.target.value)} className="h-10 w-full pl-7 pr-3 text-lg rounded-md border border-input bg-background focus:ring-2 focus:ring-primary/20 outline-none transition-all" placeholder="1000" min="1" />
              </div>
            </div>
            <div>
              <label className="text-base font-medium block mb-1.5">Annual Coupon Rate</label>
              <div className="relative">
                <input type="number" value={couponRate} onChange={(e) => setCouponRate(e.target.value)} className="h-10 w-full pl-3 pr-8 text-lg rounded-md border border-input bg-background focus:ring-2 focus:ring-primary/20 outline-none transition-all" placeholder="6" step="0.1" />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">%</span>
              </div>
            </div>
            <div>
              <label className="text-base font-medium block mb-1.5">Years to Maturity</label>
              <div className="relative">
                <input type="number" value={years} onChange={(e) => setYears(e.target.value)} className="h-10 w-full pl-3 pr-16 text-lg rounded-md border border-input bg-background focus:ring-2 focus:ring-primary/20 outline-none transition-all" placeholder="10" min="1" max="50" />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">years</span>
              </div>
            </div>
            <div>
              <label className="text-base font-medium block mb-1.5">Payment Frequency</label>
              <select value={frequency} onChange={(e) => setFrequency(e.target.value)} className="h-10 w-full px-3 text-base rounded-md border border-input bg-background focus:ring-2 focus:ring-primary/20 outline-none transition-all">
                <option value="1">Annual</option>
                <option value="2">Semi-Annual</option>
                <option value="4">Quarterly</option>
                <option value="12">Monthly</option>
              </select>
            </div>
            <div className="flex gap-3">
              <button onClick={() => calculate()} className="flex-1 h-10 bg-primary hover:bg-primary/90 text-primary-foreground rounded-md font-semibold text-base flex items-center justify-center gap-2 transition-colors">Calculate</button>
              <button onClick={reset} className="h-10 w-10 border border-border rounded-md flex items-center justify-center hover:bg-secondary transition-colors" aria-label="Reset">
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {!result && <p role="alert">Enter positive bond values, a valid coupon, and a term ending after a whole number of coupon periods.</p>}
            {result && <CopyCalculatorResult text={`Nominal annual yield to maturity: ${fmt(result.ytmPercent)}%`} />}
            {result && (<>
              <div className="bg-primary/10 border-l-4 border-primary rounded-lg p-4">
                <div className="text-xs text-muted-foreground mb-1 uppercase tracking-wider">Yield to Maturity (YTM)</div>
                <div className="text-4xl font-bold text-primary">{fmt(result.ytmPercent)}%</div>
                <div className="text-sm text-muted-foreground mt-1">
                  Current yield: {fmt(result.currentYield)}% · Bond is trading at a {result.premium > 0 ? "discount" : "premium"} (${fmt(Math.abs(result.premium))})
                </div>
              </div>
              <div className="card-calculator !p-4 border border-border bg-card">
                <h3 className="text-base font-semibold mb-3">Bond Analysis Breakdown</h3>
                <table className="w-full text-base"><tbody>
                  {[
                    { label: "Market Price", value: `$${fmt(result.P)}` },
                    { label: "Face Value (Par)", value: `$${fmt(result.FV)}` },
                    { label: "Annual Coupon", value: `$${fmt(result.annualCoupon)}` },
                    { label: `Payment per Period (${result.FREQ === 1 ? "Annual" : result.FREQ === 2 ? "Semi-Annual" : result.FREQ === 4 ? "Quarterly" : "Monthly"})`, value: `$${fmt(result.couponPayment)}` },
                    { label: "Total Periods", value: `${result.n}` },
                    { label: "Yield to Maturity (YTM)", value: `${fmt(result.ytmPercent)}%` },
                    { label: "Current Yield", value: `${fmt(result.currentYield)}%` },
                    { label: "Discount / Premium", value: `${result.premium >= 0 ? "Discount" : "Premium"}: $${fmt(Math.abs(result.premium))}` },
                  ].map((r, i) => (
                    <tr key={i} className="border-b last:border-0">
                      <td className="py-2 text-muted-foreground">{r.label}</td>
                      <td className="text-right font-medium">{r.value}</td>
                    </tr>
                  ))}
                </tbody></table>
              </div>
              <div className="card-calculator !p-4 border border-border bg-card">
                <h3 className="text-base font-semibold mb-3">Price-Yield Relationship</h3>
                <p className="text-xs text-muted-foreground mb-3">Bond price vs yield — the dot marks your current bond</p>
                <ResponsiveContainer width="100%" height={240}>
                  <LineChart data={result.chartData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="ytm" tick={{ fontSize: 10 }} tickFormatter={(v) => `${v}%`} />
                    <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `$${v}`} />
                    <Tooltip formatter={(v: any) => `$${Number(v).toFixed(2)}`} labelFormatter={(l) => `Yield: ${l}%`} />
                    <ReferenceLine x={parseFloat(fmt(result.ytmPercent))} stroke="hsl(var(--primary))" strokeDasharray="4 2" label={{ value: "YTM", position: "top", fontSize: 10 }} />
                    <Line type="monotone" dataKey="price" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} name="Bond Price" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="bg-muted/30 rounded-lg p-6">
                <h3 className="text-base font-semibold mb-4">Yield Summary</h3>
                <div className="space-y-3">
                  {[
                    { label: "Coupon Rate", value: `${couponRate}%` },
                    { label: "Current Yield", value: `${fmt(result.currentYield)}%` },
                    { label: "Yield to Maturity", value: `${fmt(result.ytmPercent)}%` },
                    { label: "YTM vs Coupon", value: result.premium > 0 ? `+${fmt(result.ytmPercent - result.couponPercent)}% (discount bond)` : `${fmt(result.ytmPercent - result.couponPercent)}% (${result.premium < 0 ? "premium bond" : "par bond"})` },
                    { label: "Price Type", value: result.premium >= 0 ? "Discount Bond" : "Premium Bond", border: true, bold: true },
                  ].map((s, i) => (
                    <div key={i} className={`flex justify-between text-base ${s.border ? "border-t pt-3" : ""}`}>
                      <span className="text-muted-foreground">{s.label}</span>
                      <span className={s.bold ? "font-bold text-primary" : "font-medium"}>{s.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>)}
          </div>
        </div>

        <PopularCalculators exclude="/calculator/yield-to-maturity-calculator" />
      </div>
    </>
  );
};

export default YieldToMaturityCalculator;
