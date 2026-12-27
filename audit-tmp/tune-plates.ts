import { simulateCVD, toOklchObj, toHex } from "../src/domains/colors/lib/color";

function dist(a: string, b: string) {
  const oa = toOklchObj(a);
  const ob = toOklchObj(b);
  const dh = (((oa.h - ob.h + 540) % 360) - 180) / 180;
  return Math.sqrt((oa.l - ob.l) ** 2 + (oa.c - ob.c) ** 2 + (0.2 * dh) ** 2);
}

// Find a bg color in target hue range that minimizes CVD distance to fg while keeping normal dist >= 0.16
function findConfusionPair(fgHex: string, bgHueMin: number, bgHueMax: number, cvd: "deuteranopia" | "protanopia" | "tritanopia") {
  let best = { bg: "", cvdDist: 999, normDist: 0 };
  for (let l = 0.45; l <= 0.72; l += 0.01) {
    for (let c = 0.08; c <= 0.18; c += 0.01) {
      for (let h = bgHueMin; h <= bgHueMax; h += 3) {
        const bg = toHex(`oklch(${l} ${c} ${h})`);
        const nD = dist(fgHex, bg);
        if (nD < 0.14) continue;
        const cD = dist(simulateCVD(fgHex, cvd), simulateCVD(bg, cvd));
        if (cD < best.cvdDist) {
          best = { bg: bg.toUpperCase(), cvdDist: cD, normDist: nD };
        }
      }
    }
  }
  return best;
}

console.log("Plate 2 (deuteranopia, fg #D95E3B):", findConfusionPair("#D95E3B", 110, 155, "deuteranopia"));
console.log("Plate 3 (protanopia, fg #C85A32):", findConfusionPair("#C85A32", 110, 155, "protanopia"));
console.log("Plate 4 (deuteranopia, fg #6C9A5E):", findConfusionPair("#6C9A5E", 20, 55, "deuteranopia"));
console.log("Plate 5 (protanopia, fg #749956):", findConfusionPair("#749956", 20, 55, "protanopia"));
console.log("Plate 6 (tritanopia, fg #4B7BB8):", findConfusionPair("#4B7BB8", 115, 165, "tritanopia"));
