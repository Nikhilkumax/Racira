import { simulateCVD, toOklchObj } from "../src/domains/colors/lib/color";

const plates = [
  { name: "Plate 1 (Control)", fg: "#E4572E", bg: "#4D908E", cvd: "deuteranopia" as const },
  { name: "Plate 2 (RG)", fg: "#D9534F", bg: "#7A9A5B", cvd: "deuteranopia" as const },
  { name: "Plate 3 (RG)", fg: "#C85A32", bg: "#7D9B55", cvd: "protanopia" as const },
  { name: "Plate 4 (RG)", fg: "#6C9A5E", bg: "#C9624B", cvd: "deuteranopia" as const },
  { name: "Plate 5 (RG)", fg: "#749956", bg: "#C96846", cvd: "protanopia" as const },
  { name: "Plate 6 (BY)", fg: "#4B7BB8", bg: "#7E9E6B", cvd: "tritanopia" as const },
];

function dist(a: string, b: string) {
  const oa = toOklchObj(a);
  const ob = toOklchObj(b);
  const dh = (((oa.h - ob.h + 540) % 360) - 180) / 180;
  return Math.sqrt((oa.l - ob.l) ** 2 + (oa.c - ob.c) ** 2 + (0.2 * dh) ** 2).toFixed(3);
}

for (const p of plates) {
  const simFg = simulateCVD(p.fg, p.cvd);
  const simBg = simulateCVD(p.bg, p.cvd);
  console.log(p.name, "| normal:", dist(p.fg, p.bg), "| under", p.cvd + ":", dist(simFg, simBg));
}
