import { boundedInteger } from "./bounded-integer";

export function gridLayout(cols: unknown, rows: unknown, gap: unknown) {
  const columns = boundedInteger(cols, 1, 8, "Cols");
  const rowCount = boundedInteger(rows, 1, 6, "Rows");
  const gapPixels = boundedInteger(gap, 0, 32, "Gap");
  // Both the preview and export consume these exact track definitions.
  const style = {
    display: "grid",
    gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
    gridTemplateRows: `repeat(${rowCount}, 48px)`,
    gap: `${gapPixels}px`,
  };
  const css = `display: grid;\ngrid-template-columns: ${style.gridTemplateColumns};\ngrid-template-rows: ${style.gridTemplateRows};\ngap: ${style.gap};`;
  return { style, css, cells: columns * rowCount };
}
