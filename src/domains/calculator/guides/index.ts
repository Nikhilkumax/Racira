import type { CalculatorGuide } from "./types";
import { batchOneGuides } from "./batch-one";
import { batchTwoGuides } from "./batch-two";
import { batchThreeGuides } from "./batch-three";

const guides: Readonly<Record<string, CalculatorGuide>> = {
  ...batchOneGuides,
  ...batchTwoGuides,
  ...batchThreeGuides,
};

export function getCalculatorGuide(slug: string): CalculatorGuide | undefined {
  return Object.prototype.hasOwnProperty.call(guides, slug) ? guides[slug] : undefined;
}
