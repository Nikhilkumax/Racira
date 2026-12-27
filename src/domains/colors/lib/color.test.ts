import assert from "node:assert/strict";
import test from "node:test";
import {
  applyCVDToImageData,
  getMaterialUiPalette,
  getRelativeLuminance,
  isCompleteHex,
  isCompleteHex8,
  simulateCVD,
  toHex8,
  toOklchString,
  toRgbString,
} from "./color";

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
