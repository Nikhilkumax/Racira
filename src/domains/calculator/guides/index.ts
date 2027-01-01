import type { CalculatorGuide } from "./types";
import { batchOneGuides } from "./batch-one";

const guides: Readonly<Record<string, CalculatorGuide>> = {
  ...batchOneGuides,
};

export function getCalculatorGuide(slug: string): CalculatorGuide | undefined {
  return Object.prototype.hasOwnProperty.call(guides, slug) ? guides[slug] : undefined;
}
