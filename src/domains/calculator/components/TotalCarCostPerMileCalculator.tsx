"use client";

import NumericCalculator, { usd } from "./ui/NumericCalculator";
import { sumBalances } from "../lib/balance-sheet-ratios";

export function calculateCarCostPerMile(miles: number, mpg: number, price: number, depreciation: number, interest: number, costs: number[]) {
  const operating = sumBalances(costs);
  if (operating === null || sumBalances([price, interest, miles]) === null || !Number.isFinite(depreciation) || Math.abs(depreciation) > 1e12 ||
      !Number.isFinite(mpg) || mpg < .01 || mpg > 1e6) return null;
  const fuel = miles / mpg * price;
  const annual = fuel + depreciation + interest + operating;
  const rate = miles > 0 ? annual / miles : null;
  return { fuel, annual, operating, perMile: rate !== null && Number.isFinite(rate) ? rate : null };
}

export default function TotalCarCostPerMileCalculator() {
  return <NumericCalculator slug="total-car-cost-per-mile-calculator" printable
    fields={[
      { id: "miles", label: "Annual distance (mi)", initial: 15000 },
      { id: "mpg", label: "Fuel economy (mi per US gallon)", initial: 25 },
      { id: "price", label: "Fuel price per US gallon ($)", initial: 3.5 },
      { id: "depreciation", label: "Annual loss in vehicle value ($, negative for appreciation)", initial: 4500 },
      { id: "interest", label: "Loan interest paid during the year ($)", initial: 1200 },
      { id: "insurance", label: "Annual insurance ($)", initial: 1200 },
      { id: "maintenance", label: "Annual maintenance and repairs ($)", initial: 800 },
      { id: "other", label: "Annual registration, parking and other costs ($)", initial: 200 },
    ]}
    error="Use non-negative miles and expenses. Fuel economy must be positive. Use a negative value loss only for appreciation."
    evaluate={({ miles, mpg, price, depreciation, interest, insurance, maintenance, other }) => {
      const r = calculateCarCostPerMile(miles, mpg, price, depreciation, interest, [insurance, maintenance, other]);
      return r && { label: "Annual ownership cost per mile", value: r.perMile === null ? "Unavailable for the entered mileage" : usd(r.perMile),
        details: [["Total ownership and operating cost", usd(r.annual)], ["Fuel", usd(r.fuel)], ["Change in vehicle value", usd(depreciation)],
          ["Interest", usd(interest)], ["Other operating expenses", usd(r.operating)]] };
    }}
  />;
}
