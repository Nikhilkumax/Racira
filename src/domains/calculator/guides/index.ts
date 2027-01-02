import type { CalculatorGuide } from "./types";
import { batchOneGuides } from "./batch-one";
import { batchTwoGuides } from "./batch-two";
import { batchThreeGuides } from "./batch-three";
import { batchFourGuides } from "./batch-four";

const guides: Readonly<Record<string, CalculatorGuide>> = {
  ...batchOneGuides,
  ...batchTwoGuides,
  ...batchThreeGuides,
  ...batchFourGuides,
};

export function getCalculatorGuide(slug: string): CalculatorGuide | undefined {
  return Object.prototype.hasOwnProperty.call(guides, slug) ? guides[slug] : undefined;
}
