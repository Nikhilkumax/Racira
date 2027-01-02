import type { CalculatorGuide } from "./types";
import { batchOneGuides } from "./batch-one";
import { batchTwoGuides } from "./batch-two";
import { batchThreeGuides } from "./batch-three";
import { batchFourGuides } from "./batch-four";
import { batchFiveGuides } from "./batch-five";
import { batchSixGuides } from "./batch-six";
import { batchSevenGuides } from "./batch-seven";

const guides: Readonly<Record<string, CalculatorGuide>> = {
  ...batchOneGuides,
  ...batchTwoGuides,
  ...batchThreeGuides,
  ...batchFourGuides,
  ...batchFiveGuides,
  ...batchSixGuides,
  ...batchSevenGuides,
};

export function getCalculatorGuide(slug: string): CalculatorGuide | undefined {
  return Object.prototype.hasOwnProperty.call(guides, slug) ? guides[slug] : undefined;
}
