"use client";

import { useState } from "react";
import { cadNumber } from "../shared/numbers";
import { CalcLayout, FormGrid, Num, Panel, PanelTitle, Res, ResBox, fmt } from "./ui";

/**
 * True Position Calculator — actual position diameter of a feature from its
 * measured X/Y deviation from true position:
 *   actual position Ø = 2·√(dx² + dy²)
 * Compared against the positional tolerance (a diameter) for pass/fail.
 */
export default function TruePositionCalculator() {
  const [dx, setDx] = useState("0.1");
  const [dy, setDy] = useState("0.2");
  const [tol, setTol] = useState("0.5");

  const dxv = cadNumber(dx);
  const dyv = cadNumber(dy);
  const tolv = cadNumber(tol);
  const tolInvalid = tol.trim() !== "" && (!Number.isFinite(tolv) || tolv <= 0);
  const valid = Number.isFinite(dxv) && Number.isFinite(dyv) && Number.isFinite(tolv) && tolv > 0;

  const radial = valid ? Math.hypot(dxv, dyv) : NaN;
  const tp = valid ? 2 * radial : NaN;
  const pass = valid ? tp <= tolv : false;

  return (
    <CalcLayout>
      <Panel>
        <PanelTitle>Measured deviations from true position</PanelTitle>
        <FormGrid>
          <Num name="dx" label="ΔX (measured − basic)" unit="mm" value={dx} onChange={setDx} />
          <Num name="dy" label="ΔY (measured − basic)" unit="mm" value={dy} onChange={setDy} />
          <Num name="tol" label="Positional tolerance Ø" unit="mm" value={tol} onChange={setTol} />
        </FormGrid>
        {(tolInvalid || !valid) && (
          <p data-testid="tol-error" className="mt-2 text-xs font-medium text-destructive">
            Enter finite X and Y deviations and a positional tolerance greater than zero.
          </p>
        )}
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          Position Ø tolerance = 2 × radial deviation, e.g. 0.1 mm off in X and 0.2 mm off in Y is a Ø 0.447 mm
          actual position. With Ø 0.5, a deviation of 0.25 mm on one axis leaves no allowance on the other.
        </p>
      </Panel>
      <Panel>
        <PanelTitle>Result</PanelTitle>
        <ResBox>
          {/* Fixed 3 decimals: tolerance readouts keep significant trailing zeros (1.000 ≠ 1). */}
          <Res name="tp" label="Actual position (Ø)" value={valid ? `Ø ${fmt(tp, 3)} mm` : "—"} />
          <Res name="radial" label="Radial deviation" value={valid ? `${fmt(radial, 3)} mm` : "—"} />
          <Res
            name="status"
            label="Within entered XY tolerance?"
            value={valid ? (pass ? "PASS ✓" : "FAIL ✗") : "—"}
          />
        </ResBox>
      </Panel>
    </CalcLayout>
  );
}
