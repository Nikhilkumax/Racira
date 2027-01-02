import test from "node:test";
import assert from "node:assert/strict";
import { computeAngel, DEFAULTS as angel } from "../../src/domains/calculator/components/AngelInvestmentReturnCalculator";
import { calculateBreakBulk, DEFAULTS as cargo } from "../../src/domains/calculator/components/BreakBulkCargoCostCalculator";
import { scoreF1, totalChampionshipPoints } from "../../src/domains/calculator/components/ChampionshipPointsCalculator";
import { calculateFunctionPoints, estimateFunctionPointEffort } from "../../src/domains/calculator/components/FunctionPointCalculator";
import { calculateGoals } from "../../src/domains/calculator/components/SoccerGoalsPerGameCalculator";
import { calculateSsd, DEFAULTS as ssd } from "../../src/domains/calculator/components/SsdTbwCalculator";
import { calculateWetland } from "../../src/domains/calculator/components/WetlandMitigationRatioCalculator";

const near = (actual: number | null, expected: number) =>
  assert.ok(actual !== null && Math.abs(actual - expected) < 1e-8, `${actual} differs from ${expected}`);

test("single equity exit, post-money ownership and compounded return", () => {
  const result = computeAngel(angel);
  assert.equal(result.postMoneyValuation, 5_000_000);
  assert.equal(result.ownershipAtInvestment, 1);
  assert.equal(result.ownershipAtExit, 0.8);
  assert.equal(result.exitProceeds, 400_000);
  assert.equal(result.netProfit, 350_000);
  assert.equal(result.moic, 8);
  near(result.irr, (8 ** (1 / 7) - 1) * 100);
  assert.equal(result.requiredExitForTarget, 62_500_000);
  const zeroExit = computeAngel({ ...angel, expectedExitValuation: 0, timeToExitYears: 0.5 });
  assert.equal(zeroExit.netProfit, -50_000);
  assert.equal(zeroExit.irr, -100);
  assert.deepEqual(zeroExit.path.map(({ year, value }) => [year, value]), [[0, 50_000], [0.5, 0]]);
  for (const initialInvestment of [0, NaN, Infinity, -1, 1e20, 1_000_001]) {
    assert.equal(computeAngel({ ...angel, initialInvestment }).valid, false);
  }
});

test("breakbulk named charge bases and W/M freight-tonne comparison", () => {
  // Independently total $4,500 + $1,400 + $1,000 + $1,125 + $288 + $750 + $1,200 + $450.
  const result = calculateBreakBulk(cargo);
  near(result.total, 10_713);
  assert.equal(result.freightTonnes, 400);
  near(result.perFreightTonne, 26.7825);
  assert.equal(result.vsContainer, 1_713);
  assert.equal(calculateBreakBulk({ ...cargo, containerAlternative: 10_713, decimals: 2 }).vsContainer, 0);
  assert.equal(calculateBreakBulk({ ...cargo, containerAlternative: null, decimals: 1 }).vsContainer, null);
  near(calculateBreakBulk({ ...cargo, storageDays: 0, trucks: 0, insurancePct: 0 }).total, 8_550);
  for (const trucks of [0.5, -1, NaN, Infinity, 1e20]) assert.equal(calculateBreakBulk({ ...cargo, trucks }).valid, false);
  assert.equal(calculateBreakBulk({ ...cargo, volumeCbm: 0 }).valid, false);
});

test("2027 FIA A2.2 shortened races, dead heats and exact thresholds", () => {
  assert.equal(scoreF1("race", 1, 1, 14, 60, true), 6);
  assert.equal(scoreF1("race", 1, 1, 15, 60, true), 13);
  assert.equal(scoreF1("race", 1, 1, 30, 60, true), 19);
  assert.equal(scoreF1("race", 1, 1, 45, 60, true), 25);
  assert.deepEqual(totalChampionshipPoints(100, scoreF1("race", 2, 1, 36, 60, true)), { event: 14, total: 114 });
  assert.equal(scoreF1("race", 2, 2, 36, 60, true), 13);
  assert.equal(scoreF1("race", 9, 3, 60, 60, true), 1);
  assert.equal(scoreF1("race", 1, 1, 60, 60, false), 0);
  assert.equal(scoreF1("race", 0, 1, 60, 60, true), 0);
  assert.equal(scoreF1("race", 1, 1, 61, 60, true), null);
});

test("2027 FIA sprint threshold and manually entered net points", () => {
  assert.equal(scoreF1("sprint", 1, 1, 9, 20, true), 0);
  assert.equal(scoreF1("sprint", 1, 1, 10, 20, true), 8);
  assert.equal(scoreF1("sprint", 8, 1, 20, 20, true), 1);
  assert.deepEqual(totalChampionshipPoints(10, -2), { event: -2, total: 8 });
  assert.equal(totalChampionshipPoints(NaN, 5), null);
});

test("IFPUG unadjusted weights for all function and complexity types", () => {
  const result = calculateFunctionPoints([[0, 8, 0], [0, 4, 0], [0, 6, 0], [0, 2, 0], [0, 1, 0]]);
  assert.deepEqual(result, { subtotals: [32, 20, 24, 20, 7], points: 103 });
  const everyLevel = Array.from({ length: 5 }, () => [1, 1, 1]);
  assert.deepEqual(calculateFunctionPoints(everyLevel), { subtotals: [13, 16, 13, 32, 22], points: 96 });
  assert.equal(calculateFunctionPoints(Array.from({ length: 5 }, () => [0, 0, 0]))?.points, 0);
  assert.equal(calculateFunctionPoints([[-1, 0, 0], ...everyLevel.slice(1)]), null);
  assert.deepEqual(estimateFunctionPointEffort(103, 10, 8000), { effort: 10.3, cost: 82_400 });
  assert.equal(estimateFunctionPointEffort(103, 0, 8000), null);
});

test("soccer appearance rate, time-normalized rate, projection and team share", () => {
  const result = calculateGoals(12, 20, 1600, 38, 30);
  assert.ok(result);
  near(result.goalsPerGame, 0.6);
  near(result.per90, 0.675);
  near(result.minutesPerGoal, 400 / 3);
  near(result.projectedGoals, 22.8);
  assert.equal(result.teamShare, 40);
  assert.equal(calculateGoals(0, 3, 90, 0, 0)?.minutesPerGoal, null);
  assert.equal(calculateGoals(1, 1, 90, 1)?.teamShare, null);
  assert.equal(calculateGoals(2, 3, 90, 1, 1), null);
  assert.equal(calculateGoals(0, 0, 0, 1), null);
});

test("SSD host write endurance, binary basis, and calendar-anniversary growth", () => {
  const baseline = calculateSsd(ssd);
  near(baseline.dwpd, 0.05);
  near(baseline.annualWritesTb, 18.25);
  near(baseline.yearsConstant, 600 / 18.25);
  near(baseline.warrantyWritesTb, 91.25);
  const growth = calculateSsd({ ...ssd, dailyWritesGb: 100, tbwTb: 73, annualGrowthPct: 100, warrantyYears: 2 });
  near(growth.yearsWithGrowth, 1.5);
  near(growth.warrantyWritesTb, 109.5);
  const fractional = calculateSsd({ ...ssd, dailyWritesGb: 100, tbwTb: 73, annualGrowthPct: 100, warrantyYears: 1.5 });
  near(fractional.warrantyWritesTb, 73);
  const binary = calculateSsd({ ...ssd, capacityGb: 1024, dailyWritesGb: 1, tbwTb: 1, unitBase: "binary", decimals: 0 });
  near(binary.yearsConstant, 1024 / 365);
  assert.equal(binary.tbwBytes, 2 ** 40);
  assert.equal(calculateSsd({ ...ssd, dailyWritesGb: 0 }).yearsConstant, null);
  assert.equal(calculateSsd({ ...ssd, dailyWritesGb: 0 }).warrantyWritesTb, 0);
  assert.equal(calculateSsd({ ...ssd, annualGrowthPct: -1 }).valid, false);
});

test("33 CFR 332.3 scenario with independent area and credit requirements", () => {
  const planned = { impact: 2, ratio: 2, debit: 3, yield: 0.5, buffer: 1, cost: 10_000 };
  assert.deepEqual(calculateWetland("ratio", planned), { ratioAcres: 4, creditAcres: null, replacement: 4, acres: 5, cost: 50_000 });
  assert.deepEqual(calculateWetland("credits", planned), { ratioAcres: null, creditAcres: 6, replacement: 6, acres: 7, cost: 70_000 });
  assert.deepEqual(calculateWetland("both", planned), { ratioAcres: 4, creditAcres: 6, replacement: 6, acres: 7, cost: 70_000 });
  assert.equal(calculateWetland("ratio", { ...planned, impact: 0, buffer: 0 })?.cost, 0);
  assert.equal(calculateWetland("both", { ...planned, yield: 0 }), null);
  assert.equal(calculateWetland("credits", { ...planned, cost: NaN }), null);
});
