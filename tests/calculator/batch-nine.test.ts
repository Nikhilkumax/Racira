import test from "node:test";
import assert from "node:assert/strict";
import { calculateBodyFrame } from "../../src/domains/calculator/components/BodyFrameSizeCalculator";
import { calculateMetCalories } from "../../src/domains/calculator/components/MetsBasedCalorieBurnCalculator";
import { calculateBai } from "../../src/domains/calculator/components/BodyAdiposityIndexBaiCalculator";
import { calculateAdultWeight } from "../../src/domains/calculator/components/HealthyWeightCalculator";
import { calculatePerimeter } from "../../src/domains/calculator/components/PerimeterCalculator";
import { convertAngles } from "../../src/domains/calculator/components/AngleConverter";
import { calculateZScore } from "../../src/domains/calculator/components/ZScoreCalculator";
import { calculateNthRoot } from "../../src/domains/calculator/components/NthRootCalculator";
import { calculateVariation } from "../../src/domains/calculator/components/CoefficientOfVariationCalculator";
import { calculateHarmonicMean } from "../../src/domains/calculator/components/HarmonicMeanCalculator";

function near(actual: number | null | undefined, expected: number, tolerance = 1e-8) {
  assert.ok(actual != null && Math.abs(actual - expected) < tolerance, `${actual} versus ${expected}`);
}

test("MedlinePlus adult wrist chart in each reference and unit", () => {
  assert.equal(calculateBodyFrame("women", 64, 6.1, false)?.frame, "Medium");
  assert.equal(calculateBodyFrame("women", 162.56, 15.494, true)?.frame, "Medium");
  assert.equal(calculateBodyFrame("women", 61, 5.5, false)?.frame, "Medium");
  assert.equal(calculateBodyFrame("women", 65, 6.3, false)?.frame, "Large");
  assert.equal(calculateBodyFrame("men", 70, 6.1, false)?.frame, "Small");
  assert.equal(calculateBodyFrame("men", 70, 6.5, false)?.frame, "Small/medium boundary in the table");
  assert.equal(calculateBodyFrame("men", 65, 7, false)?.frame, "Outside the published table");
});

test("Compendium MET oxygen equivalent, units and energy above rest", () => {
  near(calculateMetCalories(70, false, 30, 3.8)?.total, 139.65);
  near(calculateMetCalories(70, false, 30, 3.8)?.aboveRest, 102.9);
  near(calculateMetCalories(70 / .45359237, true, 30, 6.8)?.total, 249.9);
  assert.equal(calculateMetCalories(70, false, 30, 1)?.aboveRest, 0);
  assert.equal(calculateMetCalories(70, false, 0, 5)?.total, 0);
  assert.equal(calculateMetCalories(70, false, -1, 5), null);
});

test("Bergman body adiposity index uses hip centimetres and height metres", () => {
  near(calculateBai(100, 160, false), 100 / Math.sqrt(1.6 ** 3) - 18);
  near(calculateBai(100 / 2.54, 160 / 2.54, true), 100 / Math.sqrt(1.6 ** 3) - 18);
  assert.equal(calculateBai(100, 0, false), null);
});

test("CDC adult screening thresholds and exclusive upper boundary", () => {
  const normal = calculateAdultWeight(170, 70);
  near(normal?.bmi, 70 / 2.89);
  near(normal?.lower, 53.465);
  near(normal?.upperExclusive, 72.25);
  assert.equal(calculateAdultWeight(200, 100)?.category, "Overweight BMI category");
  assert.equal(calculateAdultWeight(200, 74)?.category, "Within the healthy-weight BMI category");
});

test("length of each closed boundary with triangle feasibility", () => {
  assert.equal(calculatePerimeter("rectangle", 8, 5), 26);
  assert.equal(calculatePerimeter("square", 8), 32);
  near(calculatePerimeter("circle", 5), 10 * Math.PI);
  assert.equal(calculatePerimeter("triangle", 3, 4, 5), 12);
  assert.equal(calculatePerimeter("triangle", 3, 4, 7), null);
  assert.equal(calculatePerimeter("polygon", 2, 6), 12);
  assert.equal(calculatePerimeter("polygon", 2, 3.5), null);
});

test("all angular scales represent the same full turn", () => {
  const fullTurn = [360, 2 * Math.PI, 400, 1, 21600, 1296000, 2000 * Math.PI];
  for (const [source, amount] of fullTurn.entries()) {
    const converted = convertAngles(amount, source);
    for (const [target, expected] of fullTurn.entries()) near(converted?.[target], expected, 1e-7);
  }
  near(convertAngles(-45, 0)?.[1], -Math.PI / 4);
  assert.equal(convertAngles(Infinity, 0), null);
});

test("standardization and normal-tail probabilities", () => {
  const r = calculateZScore(75, 60, 10);
  assert.equal(r?.z, 1.5);
  near(r?.below, .9331927987, 8e-8);
  near(r?.twoTail, .1336144025, 2e-7);
  near(calculateZScore(45, 60, 10)?.above, .9331927987, 8e-8);
  assert.equal(calculateZScore(1, 1, 2)?.below, .5);
  assert.equal(calculateZScore(1, 0, 0), null);
});

test("principal real root for even, odd and invalid degrees", () => {
  near(calculateNthRoot(-125, 3), -5);
  assert.equal(calculateNthRoot(81, 4), 3);
  assert.equal(calculateNthRoot(0, 3), 0);
  assert.equal(calculateNthRoot(-4, 2), null);
  assert.equal(calculateNthRoot(27, 2.5), null);
});

test("sample and population dispersion with zero-mean edge case", () => {
  near(calculateVariation([2, 4, 6], "sample")?.cv, 50);
  near(calculateVariation([2, 4, 6], "population")?.cv, Math.sqrt(8 / 3) / 4 * 100);
  assert.equal(calculateVariation([2], "population")?.cv, 0);
  assert.equal(calculateVariation([2], "sample"), null);
  assert.equal(calculateVariation([0, 0], "population"), null);
});

test("harmonic speed from equal distances and positive-domain checks", () => {
  const r = calculateHarmonicMean([30, 60]);
  near(r?.harmonic, 60 / (30 / 30 + 30 / 60));
  near(r?.arithmetic, 45);
  assert.equal(calculateHarmonicMean([7])?.harmonic, 7);
  assert.equal(calculateHarmonicMean([30, 0]), null);
  assert.equal(calculateHarmonicMean([30, -1]), null);
});
