"use client";

import { useState, useRef, useEffect } from "react";
import { readCalculatorNumber } from "../lib/read-number";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";
import PopularCalculators from "@/components/PopularCalculators";
import { Calculator, RotateCcw, Undo2, Printer, Info } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface ReturnsResults {
  returnsCount: number;
  retailValue: number;
  returnShipping: number;
  laborCost: number;
  repackCost: number;
  destructionPct: number;
  
  hardLogisticsCost: number;
  valueDestructionCost: number;
  
  totalUnitCost: number;
  totalMonthlyCost: number;
  
  chartData: { name: string; value: number; color: string }[];
  summaryStats: { label: string; value: string }[];
  breakdown: { label: string; amount: string; isTotal?: boolean; colorClass?: string }[];
}

export const calculateReturns = (
  returnsCount: number, retailValue: number, 
  returnShipping: number, laborCost: number, repackCost: number, 
  destructionPct: number
): ReturnsResults | null => {
  if (!Number.isInteger(returnsCount) || returnsCount < 0 || returnsCount > 1e9 ||
      ![retailValue, returnShipping, laborCost, repackCost].every(value => Number.isFinite(value) && value >= 0 && value <= 1e9) ||
      !Number.isFinite(destructionPct) || destructionPct < 0 || destructionPct > 100) return null;
  
  const hardLogisticsCost = returnShipping + laborCost + repackCost;
  const valueDestructionCost = retailValue * (destructionPct / 100);
  
  const totalUnitCost = hardLogisticsCost + valueDestructionCost;
  const totalMonthlyCost = totalUnitCost * returnsCount;

  const chartData = [
    { name: "Return Shipping Postage", value: returnShipping, color: "hsl(var(--amber-500))" },
    { name: "Receiving / QA Labor", value: laborCost, color: "hsl(var(--blue-500))" },
    { name: "Repackaging Materials", value: repackCost, color: "hsl(var(--emerald-500))" },
    { name: "Product Value Destruction", value: valueDestructionCost, color: "hsl(var(--destructive))" },
  ];

  const summaryStats = [
    { label: "Cost Per Returned Item", value: `$${totalUnitCost.toFixed(2)}` },
    { label: "Total Monthly Cost", value: `$${totalMonthlyCost.toLocaleString("en-US", { maximumFractionDigits: 0 })}` },
    { label: "Direct Logistics Cost", value: `$${hardLogisticsCost.toFixed(2)} / unit` },
    { label: "Value Destruction", value: `$${valueDestructionCost.toFixed(2)} / unit` },
  ];

  const breakdown = [
    { label: "Reverse Logistics Postage (Carrier Fee)", amount: `$${returnShipping.toLocaleString("en-US", { maximumFractionDigits: 2 })}`, colorClass: "text-amber-600" },
    { label: "Warehouse Receiving & Inspection Labor", amount: `$${laborCost.toLocaleString("en-US", { maximumFractionDigits: 2 })}`, colorClass: "text-blue-600" },
    { label: "Refurbishment & Repackaging Materials", amount: `$${repackCost.toLocaleString("en-US", { maximumFractionDigits: 2 })}`, colorClass: "text-emerald-600" },
    { label: `Loss of Retail Value (${destructionPct}%)`, amount: `$${valueDestructionCost.toLocaleString("en-US", { maximumFractionDigits: 2 })}`, colorClass: "text-red-500" },
    { label: "Total Processing Cost per Unit", amount: `$${totalUnitCost.toLocaleString("en-US", { maximumFractionDigits: 2 })}`, isTotal: true, colorClass: "text-foreground font-bold text-[15px]" },
    { label: `Total Monthly Estimated Cost (${returnsCount} units)`, amount: `$${totalMonthlyCost.toLocaleString("en-US", { maximumFractionDigits: 2 })}`, isTotal: true, colorClass: "text-red-600 font-bold text-[15px]" },
  ];

  return { returnsCount, retailValue, returnShipping, laborCost, repackCost, destructionPct, hardLogisticsCost, valueDestructionCost, totalUnitCost, totalMonthlyCost, chartData, summaryStats, breakdown };
};

const DEFAULTS = {
  returnsCount: "850",
  retailValue: "125",
  returnShipping: "12",
  laborCost: "4.50",
  repackCost: "1.25",
  destructionPct: "25",
};

const CompactInput = ({ id, label, value, onChange, prefix, suffix, type = "number", ...props }: any) => (
  <div className="flex flex-col">
    <label htmlFor={id} className="flex items-center text-sm font-semibold text-foreground mb-1.5">{label}</label>
    <div className="relative w-full flex items-center rounded-md border border-input bg-background h-10 overflow-hidden shadow-sm focus-within:ring-2 focus-within:ring-primary/20">
      {prefix && <span className="pl-3 pr-1 text-sm text-muted-foreground select-none pointer-events-none">{prefix}</span>}
      <input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} className="w-full h-full px-3 py-1 text-base bg-transparent outline-none border-none text-foreground" {...props} />
      {suffix && <span className="pr-3 pl-1 text-sm text-muted-foreground select-none pointer-events-none">{suffix}</span>}
    </div>
  </div>
);

export default function ReturnsProcessingCostCalculator() {
  const [returnsCount, setReturnsCount] = useState(DEFAULTS.returnsCount);
  const [retailValue, setRetailValue] = useState(DEFAULTS.retailValue);
  const [returnShipping, setReturnShipping] = useState(DEFAULTS.returnShipping);
  const [laborCost, setLaborCost] = useState(DEFAULTS.laborCost);
  const [repackCost, setRepackCost] = useState(DEFAULTS.repackCost);
  const [destructionPct, setDestructionPct] = useState(DEFAULTS.destructionPct);
  
  const [results, setResults] = useState<ReturnsResults | null>(null);
  const [mounted, setMounted] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  const handleCalculate = () => {
    setResults(calculateReturns(
      readCalculatorNumber(returnsCount), readCalculatorNumber(retailValue),
      readCalculatorNumber(returnShipping), readCalculatorNumber(laborCost), readCalculatorNumber(repackCost),
      readCalculatorNumber(destructionPct)
    ));
  };

  const handleReset = () => {
    setReturnsCount(DEFAULTS.returnsCount); setRetailValue(DEFAULTS.retailValue);
    setReturnShipping(DEFAULTS.returnShipping); setLaborCost(DEFAULTS.laborCost); setRepackCost(DEFAULTS.repackCost); setDestructionPct(DEFAULTS.destructionPct);
    setResults(calculateReturns(850, 125, 12, 4.50, 1.25, 25));
  };

  useEffect(() => { 
    setMounted(true);
    handleCalculate(); 
  }, []);

  const handlePrint = () => {
    if (!printRef.current) return;
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<html><head><title>Returns Processing Cost</title><style>body{font-family:system-ui;padding:2rem}table{width:100%;border-collapse:collapse;font-size:14px}th,td{border:1px solid #ddd;padding:8px;text-align:right}th{background:#f5f5f5;text-align:left}</style></head><body>`);
    w.document.write(printRef.current.innerHTML);
    w.document.write("</body></html>");
    w.document.close();
    w.print();
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border border-border p-2 rounded-lg shadow-sm text-xs font-semibold">
          <span className="text-muted-foreground mr-2">{payload[0].payload.name}:</span>
          <span className="text-foreground">${payload[0].value.toLocaleString(undefined, {maximumFractionDigits:2})}</span>
        </div>
      );
    }
    return null;
  };

  return (
    <>
      <div className="racira-page-container py-4">

        
        <div className="grid grid-cols-1 lg:grid-cols-[460px_minmax(0,1fr)] gap-6 items-start">
          
          <div className="card-calculator flex flex-col gap-4 !p-5 shadow-sm border border-border bg-card">
            
            <div className="flex items-center gap-2 mb-1">
              <Undo2 className="h-5 w-5 text-primary" />
              <h2 className="text-2xl font-bold mb-3">Scale & Value</h2>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <CompactInput id="qty" label="Returns per Month" value={returnsCount} onChange={setReturnsCount} tooltip="Total volume of items sent back by customers." />
              <CompactInput id="val" label="Original Retail Price" value={retailValue} onChange={setRetailValue} prefix="$" tooltip="The MSRP or selling price of a single unit." />
            </div>
            
            <div className="border-t border-border my-1"></div>

            <div className="flex items-center gap-2 mb-1">
              <Undo2 className="h-5 w-5 text-red-500" />
              <h2 className="text-2xl font-bold mb-3">Unit Reverse Logistics</h2>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <CompactInput id="shp" label="Return Shipping Postage" value={returnShipping} onChange={setReturnShipping} prefix="$" tooltip="Carrier cost to mail the item back from the customer to you." />
              <CompactInput id="lab" label="Receiving & QA Labor" value={laborCost} onChange={setLaborCost} prefix="$" tooltip="Hourly wage translated to the time it takes a worker to open the box, inspect the item, and restock it." />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <CompactInput id="rep" label="Repackaging Materials" value={repackCost} onChange={setRepackCost} prefix="$" tooltip="Cost of a new cardboard box, polybag, or tags." />
              <CompactInput id="des" label="Value Destruction" value={destructionPct} onChange={setDestructionPct} suffix="%" tooltip="If you have to sell the item open-box, 'used', or liquidate it, what % of the original price do you lose?" />
            </div>

            <div className="p-3 mt-1 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-foreground font-medium flex gap-2 items-start">
              <Info className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
              <p>Reverse logistics is notoriously inefficient. Opening a returned box, inspecting it, and making it "sellable" again often costs 3x more than shipping it out the first time.</p>
            </div>

            <div className="flex gap-3 mt-2">
              <button type="button" onClick={handleCalculate} className="h-10 w-full flex-1 bg-primary hover:bg-primary/90 text-primary-foreground rounded-md font-semibold text-base flex items-center justify-center transition-colors shadow-sm">Calculate</button>
              <button type="button" onClick={handleReset} className="h-10 w-10 border border-border rounded-md flex items-center justify-center hover:bg-secondary transition-colors shrink-0" aria-label="Reset">
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            {!results && <p role="alert">Enter a whole return count and non-negative costs up to one billion. The lost-value share must be 0–100%.</p>}
            {results && (
              <div ref={printRef} className="flex flex-col gap-4">
                
                <div className="bg-primary/10 border-l-4 border-primary rounded-lg p-5 relative">
                  <button onClick={handlePrint} className="absolute top-4 right-4 text-muted-foreground hover:text-primary transition-colors print:hidden" aria-label="Print Results">
                    <Printer className="h-4 w-4" />
                  </button>
                  <div className="text-xs uppercase tracking-wide text-muted-foreground mb-1 font-bold">
                    Cost Per Single Return
                  </div>
                  <div className="text-4xl font-bold tracking-tighter mb-2 text-red-600">
                    ${results.totalUnitCost.toFixed(2)}
                  </div>
                  <div className="text-sm text-muted-foreground font-medium flex items-center gap-2">
                    Estimated monthly cost: <span className="font-bold text-red-600">${results.totalMonthlyCost.toLocaleString("en-US", { maximumFractionDigits: 0 })}</span>
                  </div>
                </div>

                <CopyCalculatorResult text={`Per return: $${results.totalUnitCost.toFixed(2)}; monthly: $${results.totalMonthlyCost.toFixed(2)}`} />
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-0 border border-border rounded-lg overflow-hidden bg-card">
                  {results.summaryStats.map((stat, i) => (
                    <div key={i} className={`p-4 text-center ${i > 0 ? "border-l border-border" : ""} ${i === 2 ? "max-sm:border-l-0 max-sm:border-t" : ""} ${i === 3 ? "max-sm:border-t" : ""}`}>
                      <div className="text-[11px] font-bold uppercase text-muted-foreground tracking-wider mb-1">{stat.label}</div>
                      <div className="text-sm font-bold truncate">{stat.value}</div>
                    </div>
                  ))}
                </div>

                <div className="grid lg:grid-cols-2 gap-4">
                  <div className="card-calculator !p-0 border border-border bg-card overflow-hidden">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-secondary/50 border-b border-border">
                        <tr>
                          <th className="p-3 text-xs font-bold uppercase text-muted-foreground tracking-wider">Expense Breakdown</th>
                          <th className="p-3 text-right text-xs font-bold uppercase text-muted-foreground tracking-wider">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/50">
                        {results.breakdown.map((item, idx) => (
                          <tr key={idx} className={item.isTotal ? "font-bold bg-secondary/20 border-t-2 border-border" : ""}>
                            <td className="text-[13px] py-3 px-3">{item.label}</td>
                            <td className={`text-[13px] py-3 px-3 text-right ${item.colorClass || ""}`}>{item.amount}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="card-calculator !p-5 border border-border bg-card flex flex-col justify-center items-center h-full min-h-[250px]">
                    <h3 className="text-sm font-bold mb-0 w-full text-left">Return Cost Eaters</h3>
                    {mounted && (
                      <ResponsiveContainer width="100%" height={200}>
                        <PieChart>
                          <Pie
                            data={results.chartData.filter(d => d.value > 0)}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={2}
                            dataKey="value"
                            stroke="none"
                          >
                            {results.chartData.filter(d => d.value > 0).map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip content={<CustomTooltip />} />
                          <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px' }} />
                        </PieChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>

              </div>
            )}
          </div>
        </div>

        <PopularCalculators exclude="/calculator/returns-processing-cost-calculator" />
      </div>
    </>
  );
}
