import test from "node:test";
import assert from "node:assert/strict";
import { calculateMeteredBill, METERED_DEFAULTS } from "../../src/domains/calculator/lib/metered-billing";
import { convertDataSize, DATA_SIZE_UNITS } from "../../src/domains/calculator/lib/data-size";
import { readCalculatorNumber } from "../../src/domains/calculator/lib/read-number";
import { calculateKaizen, DEFAULTS as kaizen } from "../../src/domains/calculator/components/KaizenEventSavingsCalculator";
import { calculateRepunit, REPUNIT_DEFAULTS as repunit } from "../../src/domains/calculator/components/RepunitLengthCalculator";
import { calcSird } from "../../src/domains/calculator/components/SirdEpidemicModelCalculator";
import { calculateCriticalDensity, DEFAULTS as cosmos } from "../../src/domains/calculator/components/CriticalDensityOfUniverseCalculator";

const near = (value: number, expected: number, tolerance: number) =>
  assert.ok(Math.abs(value - expected) <= tolerance, `${value} differs from ${expected} by more than ${tolerance}`);

test("metered base-plus-overage tariff and independent first-invoice arithmetic", () => {
  const result = calculateMeteredBill({ ...METERED_DEFAULTS, setupFee: "15" });
  assert.ok(result);
  // ($49 + 4500 × $0.005) × 500, plus $15 × 500 for the first month.
  assert.equal(result.monthlyCents, BigInt(7150));
  assert.equal(result.monthlyRevenueCents, BigInt(3575000));
  assert.equal(result.firstBillCents, BigInt(8650));
  assert.equal(result.firstMonthRevenueCents, BigInt(4325000));
  assert.equal(result.utilization, 145);
  assert.equal(calculateMeteredBill({ ...METERED_DEFAULTS, usage: "0" })?.monthlyCents, BigInt(4900));
  const noAllowance = calculateMeteredBill({ ...METERED_DEFAULTS, includedUnits: "0", usage: "1", customers: "3", overageRate: ".005" });
  assert.equal(noAllowance?.utilization, null);
  assert.equal(noAllowance?.monthlyRevenueCents, BigInt(14703)); // Half-cent rounds up per invoice.
  assert.equal(calculateMeteredBill({ ...METERED_DEFAULTS, customers: "0" })?.monthlyRevenueCents, BigInt(0));
  for (const usage of ["", "bad", "-1", "999999999999999999", "1.0001"]) {
    assert.equal(calculateMeteredBill({ ...METERED_DEFAULTS, usage }), null);
  }
});

test("IEC binary and decimal SI prefixes, cross-system conversion and extremes", () => {
  assert.deepEqual(convertDataSize(1024, "MiB", "GiB"), { bytes: 1073741824, converted: 1, bits: 8589934592 });
  near(convertDataSize(1, "TB", "GiB")!.converted, 931.3225746154785, 1e-10);
  assert.equal(convertDataSize(0, "PB", "PiB")?.bits, 0);
  assert.deepEqual(Object.values(DATA_SIZE_UNITS), [
    1, 1000, 1000000, 1000000000, 1000000000000, 1000000000000000,
    1024, 1048576, 1073741824, 1099511627776, 1125899906842624,
  ]);
  for (const raw of ["", "3x", "1e5000", "1e-900", "0x10"]) {
    assert.equal(convertDataSize(readCalculatorNumber(raw), "B", "MB"), null);
  }
  assert.equal(convertDataSize(-1, "B", "MB"), null);
  assert.equal(convertDataSize(1e300, "PB", "MB"), null);
});

test("geometric-series repunits, exact and scientific views, and small divisor cases", () => {
  const n = calculateRepunit({ ...repunit, length: 6 });
  assert.equal(n.exactValue, "111,111");
  assert.equal(n.digitSum, 6);
  assert.equal(n.divisorDivides, true);
  assert.equal(n.divisorOrder, 6);
  const baseTwo = calculateRepunit({ ...repunit, base: 2, length: 5, divisor: 31 });
  assert.equal(baseTwo.exactValue, "31"); // 16 + 8 + 4 + 2 + 1.
  assert.equal(baseTwo.digitSum, 4);
  assert.equal(baseTwo.divisorOrder, 5);
  assert.equal(calculateRepunit({ ...repunit, base: 2, length: 5, divisor: 4 }).divisorPossible, false);
  assert.equal(calculateRepunit({ ...repunit, length: 6, exactLimit: 5 }).exactValueShown, false);
  const one = calculateRepunit({ ...repunit, length: 1 });
  assert.equal(one.scientific, "1.000 × 10^0");
  assert.match(one.verdict, /unit/);
  assert.equal(calculateRepunit({ ...repunit, length: 201 }).decimalDigits, 201);
  // (36^200 − 1) / 35 has 310 decimal digits and exceeds Number.MAX_VALUE.
  assert.match(calculateRepunit({ ...repunit, base: 36, length: 200 }).scientific, /^[1-9]\.\d{3} × 10\^309$/);
  assert.deepEqual(calculateRepunit({ ...repunit, length: 12 }).divisorsOfLength, [2, 3, 4, 6]);
  assert.equal(calculateRepunit({ ...repunit, length: 86453 }).knownRepunitPrime, false);
  for (const length of [0, 1.5, 500001, NaN]) {
    assert.equal(calculateRepunit({ ...repunit, length }).valid, false);
  }
});

test("simple payback and first-year ROI with each Kaizen savings line", () => {
  const scenario = {
    ...kaizen, hoursSavedPerWeek: 10, workingWeeks: 50, laborRate: 30,
    overtimeHoursPerWeek: 2, overtimePremium: 1.5, qualityCostBefore: 10000,
    qualityReductionPct: 20, inventoryReduction: 10000, carryingRatePct: 10,
    spaceReleased: 100, spaceRate: 5, recurringCosts: 2000, eventCost: 9000,
  };
  const result = calculateKaizen(scenario);
  assert.equal(result.valid, true);
  assert.deepEqual([result.laborSavings, result.overtimeSavings, result.qualitySavings, result.inventorySavings, result.spaceSavings],
    [15000, 1500, 2000, 1000, 500]);
  assert.equal(result.annualHoursSaved, 500);
  assert.equal(result.netSavings, 18000);
  assert.equal(result.paybackMonths, 6);
  assert.equal(result.firstYearNet, 9000);
  assert.equal(result.roiPct, 100);
  assert.equal(calculateKaizen({ ...scenario, paybackTargetMonths: 3 }).meetsTarget, false);
  assert.equal(calculateKaizen({ ...scenario, recurringCosts: 20000 }).paybackMonths, null);
  const free = calculateKaizen({ ...scenario, eventCost: 0 });
  assert.equal(free.paybackMonths, 0);
  assert.equal(free.roiPct, null);
  for (const patch of [{ overtimeHoursPerWeek: 11 }, { laborRate: NaN }, { decimals: 3 }, { eventCost: -1 }, { workingWeeks: 53 }]) {
    assert.equal(calculateKaizen({ ...scenario, ...patch }).valid, false);
  }
});

test("discrete SIRD population balance and zero-transmission edge", () => {
  const input = { population: 1000, initialInfected: 100, transmissionRate: 0.2, recoveryRate: 0.1, fatalityRate: 20, days: 1 };
  const result = calcSird(input);
  assert.ok(result);
  assert.deepEqual([result.finalSusceptible, result.peakInfected, result.peakDay, result.totalInfected, result.totalRecovered, result.totalDeceased],
    [882, 108, 1, 118, 8, 2]);
  assert.equal(result.r0, 2);
  assert.equal(result.herdImmunity, 50);
  assert.equal(result.chartData[0].day, 0);
  assert.equal(calcSird({ ...input, transmissionRate: 0 })?.totalInfected, 100);
  assert.equal(calcSird({ ...input, initialInfected: 0 })?.totalInfected, 0);
  assert.equal(calcSird({ ...input, fatalityRate: 100 })?.totalRecovered, 0);
  for (const patch of [{ days: 1e80 }, { days: 2.5 }, { initialInfected: 1001 }, { recoveryRate: 0 }, { transmissionRate: -1 }, { fatalityRate: NaN }]) {
    assert.equal(calcSird({ ...input, ...patch }), null);
  }
});

test("Friedmann critical density, geometry and professional comparison", () => {
  const flat = { ...cosmos, hubbleConstant: 70, omegaMatter: 0.25, omegaLambda: 0.75, omegaRadiation: 0 };
  const result = calculateCriticalDensity(flat);
  assert.ok(result);
  near(result.hubbleSi, 2.2685455e-18, 1e-25);
  near(result.criticalDensity, 9.20387e-27, 1e-32);
  near(result.matterDensity, 2.30097e-27, 1e-32);
  assert.equal(result.curvature, 0);
  assert.match(calculateCriticalDensity({ ...flat, omegaLambda: 0.5 })!.geometry, /^Open/);
  assert.match(calculateCriticalDensity({ ...flat, omegaRadiation: 0.001 })!.geometry, /^Closed/);
  const pro = calculateCriticalDensity({ ...flat, proMode: true, observedDensity: 4.601935e-27 });
  assert.ok(pro);
  near(pro.densityRatio, 0.5, 1e-5);
  near(pro.redshiftAtEquality!, 0.44224957, 1e-8); // Cube root of 0.75 / 0.25 minus one.
  near(pro.hubbleRadiusMpc, 4282.7494, 1e-6); // 299,792.458 km/s / 70 km/s/Mpc.
  assert.equal(calculateCriticalDensity({ ...flat, omegaLambda: 0 })!.redshiftAtEquality, null);
  assert.equal(calculateCriticalDensity({ ...flat, proMode: true, observedDensity: 0 })!.deviationPercent, -100);
  for (const patch of [{ hubbleConstant: 0 }, { gravitationalConstant: -1 }, { omegaMatter: NaN }, { omegaLambda: 1e80 }]) {
    assert.equal(calculateCriticalDensity({ ...flat, ...patch }), null);
  }
});
