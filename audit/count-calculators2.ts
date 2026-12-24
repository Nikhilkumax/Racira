import { calculatorRegistry } from "@/domains/calculator/registry";
import { isAliasSlug } from "@/domains/calculator/canonicalSlugs";
import { isTierHidden } from "@/lib/tools/guideTiers";
import { LIVE_CALCULATORS } from "@/domains/calculator/scope";

console.log("registry total:", calculatorRegistry.length);
const live = calculatorRegistry.filter((c) => c.status === "live");
console.log("registry live:", live.length);
const soon = calculatorRegistry.filter((c) => c.status === "soon");
console.log("registry soon:", soon.length);

// How many live tools are filtered out?
const aliasLive = live.filter((c) => isAliasSlug(c.slug));
console.log("\nLive tools that are aliases:", aliasLive.length);

const tierHiddenLive = live.filter((c) => c.slug && isTierHidden("calculator", c.slug));
console.log("Live tools that are tier-hidden:", tierHiddenLive.length);

const stubLive = live.filter((c) => c.slug && [""].includes(c.slug)); // stub set is empty
console.log("Live tools that are stubs:", stubLive.length);

console.log("\n1807 - alias(", aliasLive.length, ") - tierHidden(", tierHiddenLive.length, ") =", 1807 - aliasLive.length - tierHiddenLive.length);

// Also show tier hidden by category
const tierHiddenByCat: Record<string, number> = {};
tierHiddenLive.forEach((c) => {
  tierHiddenByCat[c.category] = (tierHiddenByCat[c.category] || 0) + 1;
});
console.log("\nTier-hidden live by category:");
for (const [cat, count] of Object.entries(tierHiddenByCat).sort((a, b) => b[1] - a[1])) {
  console.log(cat.padEnd(18) + count);
}

// Alias live by category
const aliasByCat: Record<string, number> = {};
aliasLive.forEach((c) => {
  aliasByCat[c.category] = (aliasByCat[c.category] || 0) + 1;
});
console.log("\nAlias live by category:");
for (const [cat, count] of Object.entries(aliasByCat).sort((a, b) => b[1] - a[1])) {
  console.log(cat.padEnd(18) + count);
}
