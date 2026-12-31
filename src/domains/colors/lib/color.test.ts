import assert from "node:assert/strict";
import test from "node:test";
import {
  applyCVDToImageData,
  contrastRatio,
  getMaterialUiPalette,
  getRelativeLuminance,
  isCompleteHex,
  isCompleteHex8,
  simulateCVD,
  toHex8,
  toOklchString,
  toRgbString,
  wcag,
} from "./color";
import { formatContrastRatio } from "../../../lib/color-contrast";
import { contrastRatio as typographyContrast, parseHex, ratioVerdict } from "../../typography/components/tools/color";

test("contrast thresholds use the unrounded ratio and display truncates below each boundary", () => {
  const belowAA = contrastRatio("#70787D", "#FFFFFF");
  assert.ok(Math.abs(belowAA - 4.495179631797214) < 1e-12);
  assert.equal(wcag("#70787D", "#FFFFFF").aa_normal, false);
  assert.equal(wcag("#70787D", "#FFFFFF").aaa_large, false);
  assert.equal(formatContrastRatio(belowAA), "4.49");
  for (const [hex, threshold, expected] of [
    ["#949494", 3, 3.0334698257384747],
    ["#767676", 4.5, 4.542224959605253],
    ["#595959", 7, 7.004729208035935],
  ] as const) {
    const raw = contrastRatio(hex, "#FFFFFF");
    assert.ok(Math.abs(raw - expected) < 1e-12, hex);
    assert.ok(raw >= threshold && raw < threshold + 0.05, hex);
    const result = wcag(hex, "#FFFFFF");
    assert.equal(result.aa_large, true);
    assert.equal(result.aa_normal, raw >= 4.5);
    assert.equal(result.aaa_large, raw >= 4.5);
    assert.equal(result.aaa_normal, raw >= 7);
    assert.ok(Number(formatContrastRatio(raw)) >= threshold, hex);
    const typography = typographyContrast(parseHex(hex)!, parseHex("#FFFFFF")!);
    assert.ok(Math.abs(typography - raw) < 1e-12);
    assert.equal(ratioVerdict(typography, false)[0].pass, raw >= 4.5);
  }
  assert.equal(wcag("#959595", "#FFFFFF").aa_large, false);
  assert.equal(formatContrastRatio(contrastRatio("#959595", "#FFFFFF")), "2.99");
  for (const threshold of [3, 4.5, 7]) {
    assert.ok(Number(formatContrastRatio(threshold - 0.000001)) < threshold);
    assert.equal(Number(formatContrastRatio(threshold)), threshold);
  }
  assert.equal(contrastRatio("#000000", "#FFFFFF"), 21);
});

test("hex commits distinguish RGB, RGBA, and incomplete drafts", () => {
  assert.equal(isCompleteHex("#F00"), true);
  assert.equal(isCompleteHex("#FF0000"), true);
  assert.equal(isCompleteHex("#FF000080"), false);
  assert.equal(isCompleteHex8("#FF000080"), true);
  for (const draft of ["", "#9999", "#9999C", "#FF00008", "blue"]) {
    assert.equal(isCompleteHex(draft) || isCompleteHex8(draft), false, draft);
  }
  assert.equal(toHex8("#FF000080"), "#ff000080");
  assert.equal(toRgbString("#FF000080"), "rgba(255, 0, 0, 0.5)");
  assert.equal(toOklchString("#FF000080"), "oklch(0.628 0.2577 29.2 / 0.502)");
  assert.equal(toOklchString("#FF0000"), "oklch(0.628 0.2577 29.2)");
});

test("WCAG luminance and anchor contrast use linearized sRGB", () => {
  assert.equal(getRelativeLuminance("#000000").lum, 0);
  assert.equal(getRelativeLuminance("#FFFFFF").lum, 1);
  assert.equal(getRelativeLuminance("#FF0000").lum, 0.2126);
  assert.equal(getRelativeLuminance("#00FF00").lum, 0.7152);
  assert.equal(getRelativeLuminance("#0000FF").lum, 0.0722);
  const gray = getRelativeLuminance("#808080");
  assert.ok(Math.abs(gray.lum - 0.2158605001) < 1e-9);
  assert.equal(gray.vsWhite.toFixed(2), "3.95");
  assert.equal(gray.vsBlack.toFixed(2), "5.32");
});

test("vision simulation applies the matrix in linear RGB and preserves image alpha", () => {
  assert.equal(simulateCVD("#ff0000", "protanopia"), "#c6c500");
  assert.equal(simulateCVD("#ff0000", "protanomaly"), "#b45600");
  assert.equal(simulateCVD("#ff0000", "deuteranomaly"), "#c37600");
  assert.equal(simulateCVD("#ffffff", "achromatopsia"), "#ffffff");
  const data = new Uint8ClampedArray([255, 0, 0, 128, 0, 0, 0, 0]);
  const image = { data, width: 2, height: 1, colorSpace: "srgb" } satisfies ImageData;
  assert.equal(applyCVDToImageData(image, "protanopia"), image);
  assert.deepEqual([...data], [198, 197, 0, 128, 0, 0, 0, 0]);
});

test("Material UI tokens use the archived OKLCH offsets and higher-contrast foreground", () => {
  assert.deepEqual(getMaterialUiPalette("#ff0000"), {
    main: "#FF0000",
    light: "#FF5745",
    dark: "#CA0000",
    contrastText: "#000000",
  });
  assert.equal(getMaterialUiPalette("#111111").contrastText, "#FFFFFF");
  assert.equal(getMaterialUiPalette("#EEEEEE").contrastText, "#000000");
});
