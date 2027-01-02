"use client";

import NumericCalculator, { usd } from "./ui/NumericCalculator";
import { amortize, totalInterest } from "@/lib/auto/autoFinance";
import { sumBalances } from "../lib/balance-sheet-ratios";

export function calculateOwnership(price: number, resale: number, down: number, taxFees: number, rate: number, months: number,
  years: number, miles: number, mpg: number, fuel: number, costs: number[]) {
  const operating = sumBalances(costs);
  if (operating === null || sumBalances([price, resale, down, taxFees, miles, fuel]) === null || price === 0 ||
      down > price + taxFees || !Number.isFinite(rate) || rate < 0 || rate > 100 || !Number.isFinite(mpg) || mpg < .01 || mpg > 1e6 ||
      !Number.isInteger(months) || months < 1 || months > 600 || !Number.isInteger(years) || years < 1 || years > 30) return null;
  const loan = price + taxFees - down;
  const throughHorizon = amortize(loan, rate, months / 12).slice(0, years * 12);
  const interest = totalInterest(throughHorizon);
  const depreciation = price - resale;
  const fuelCost = miles / mpg * fuel * years;
  const total = depreciation + taxFees + interest + fuelCost + operating * years;
  return { total, depreciation, interest, fuelCost, operating: operating * years, balance: throughHorizon.at(-1)?.balance ?? 0,
    perMile: miles > 0 ? total / (miles * years) : null };
}

export default function TotalCostOfOwnershipCalculator() {
  return <NumericCalculator slug="total-cost-of-ownership-calculator"
    fields={[
      { id: "price", label: "Purchase price before fees ($)", initial: 35000 },
      { id: "resale", label: "Expected proceeds from sale at the end ($)", initial: 18000 },
      { id: "down", label: "Cash down payment ($)", initial: 5000 },
      { id: "fees", label: "Upfront purchase tax and fees included in financing calculation ($)", initial: 2300 },
      { id: "rate", label: "Annual contract interest rate (%)", initial: 6 },
      { id: "months", label: "Loan term (months)", initial: 60 },
      { id: "years", label: "Years of ownership", initial: 5 },
      { id: "miles", label: "Miles driven each year", initial: 12000 },
      { id: "mpg", label: "Miles per US gallon", initial: 30 },
      { id: "fuel", label: "Fuel price per US gallon ($)", initial: 3.5 },
      { id: "insurance", label: "Annual insurance ($)", initial: 1600 },
      { id: "service", label: "Annual service and maintenance ($)", initial: 650 },
      { id: "other", label: "Other annual operating expenses ($)", initial: 300 },
    ]}
    error="Check the purchase and resale amounts, term, down payment and fuel economy. Enter positive annual periods and fuel economy."
    evaluate={({ price, resale, down, fees, rate, months, years, miles, mpg, fuel, insurance, service, other }) => {
      const r = calculateOwnership(price, resale, down, fees, rate, months, years, miles, mpg, fuel, [insurance, service, other]);
      return r && { label: "Estimated ownership cost", value: usd(r.total), details: [
        ["Vehicle value lost", usd(r.depreciation)], ["Initial tax and fees", usd(fees)], ["Interest during ownership", usd(r.interest)],
        ["Loan balance at end of ownership", usd(r.balance)], ["Fuel", usd(r.fuelCost)], ["Other operating costs", usd(r.operating)],
        ["Cost per mile", r.perMile === null ? "Unavailable at zero miles" : usd(r.perMile)],
      ] };
    }}
  />;
}
