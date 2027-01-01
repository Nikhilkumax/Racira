"use client";

import { useState } from "react";
import { angle360, cadNumber } from "../shared/numbers";
import { CalcLayout, FormGrid, Num, Panel, PanelTitle, Res, ResBox, Sel, fmt } from "../easy/ui";

/**
 * Coordinate Input Tool — Cartesian ↔ Polar conversion.
 *   Cartesian mode: (x, y) → r = √(x²+y²), θ = atan2(y, x) normalised to
 *   0–360° (and the signed −180…180 equivalent).
 *   Polar mode: (r, θ) → x = r·cos θ, y = r·sin θ.
 */
export default function CoordinateInputTool() {
  const [mode, setMode] = useState("cart");
  const [unit, setUnit] = useState("mm");
  const [x, setX] = useState("30");
  const [y, setY] = useState("40");
  const [r, setR] = useState("50");
  const [theta, setTheta] = useState("53.13");

  const xv = cadNumber(x);
  const yv = cadNumber(y);
  const rv = cadNumber(r);
  const tv = cadNumber(theta);

  const cartOk = Number.isFinite(xv) && Number.isFinite(yv);
  const negPolarR = mode === "polar" && Number.isFinite(rv) && rv < 0;
  const polOk = Number.isFinite(rv) && rv >= 0 && Number.isFinite(tv);

  const rOut = cartOk ? Math.hypot(xv, yv) : NaN;
  const thetaOut = rOut > 0 ? angle360(Math.atan2(yv, xv) * 180 / Math.PI) : NaN;
  const thetaSigned = thetaOut >= 180 ? thetaOut - 360 : thetaOut;
  const angle = angle360(tv);
  const radians = angle * Math.PI / 180;
  const xOut = polOk ? (angle === 90 || angle === 270 ? 0 : rv * Math.cos(radians)) : NaN;
  const yOut = polOk ? (angle === 0 || angle === 180 ? 0 : rv * Math.sin(radians)) : NaN;
  const quadrant = xv === 0 && yv === 0 ? "Origin" : xv === 0 ? "Y axis" : yv === 0 ? "X axis"
    : xv > 0 ? (yv > 0 ? "I" : "IV") : (yv > 0 ? "II" : "III");

  return (
    <CalcLayout>
      <Panel>
        <PanelTitle>Input</PanelTitle>
        <div className="space-y-3">
          <Sel
            name="mode"
            label="Conversion"
            value={mode}
            onChange={setMode}
            options={[
              { value: "cart", label: "Cartesian (x, y) → Polar (r, θ)" },
              { value: "polar", label: "Polar (r, θ) → Cartesian (x, y)" },
            ]}
          />
          {mode === "cart" ? (
            <FormGrid>
              <Num name="x" label="X" unit={unit} value={x} onChange={setX} />
              <Num name="y" label="Y" unit={unit} value={y} onChange={setY} />
            </FormGrid>
          ) : (
            <FormGrid>
              <Num name="r" label="Radius r" unit={unit} value={r} onChange={setR} />
              <Num name="theta" label="Angle θ" unit="°" value={theta} onChange={setTheta} />
            </FormGrid>
          )}
          <Sel
            name="unit"
            label="Unit"
            value={unit}
            onChange={setUnit}
            options={["mm", "cm", "m", "in", "ft"].map((u) => ({ value: u, label: u }))}
          />
          {!(mode === "cart" ? cartOk : polOk) && (
            <p data-testid="neg-r-error" className="text-xs font-medium text-destructive">
              {negPolarR ? "Use a nonnegative radius. Add 180° to point in the opposite direction." : "Enter finite values for both coordinates."}
            </p>
          )}
        </div>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          The classic check: (30, 40) must give r = 50 and θ = 53.13°; entering r = 50 with
          θ = 53.13° must return (30, 40).
        </p>
      </Panel>
      <Panel>
        <PanelTitle>Result</PanelTitle>
        <ResBox>
          {mode === "cart" ? (
            <>
              <Res name="r" label="Radius r" value={cartOk ? `${fmt(rOut)} ${unit}` : "—"} />
              <Res name="theta" label="Angle θ (0–360°)" value={Number.isFinite(thetaOut) ? `${Number(fmt(thetaOut)) === 360 ? "0.000" : fmt(thetaOut)}°` : "Undefined"} />
              <Res name="signed" label="Angle θ (−180…180°)" value={Number.isFinite(thetaSigned) ? `${fmt(thetaSigned)}°` : "Undefined"} />
              <Res name="quadrant" label="Quadrant" value={cartOk ? quadrant : "—"} />
            </>
          ) : (
            <>
              <Res name="x" label="X" value={polOk ? `${fmt(xOut)} ${unit}` : "—"} />
              <Res name="y" label="Y" value={polOk ? `${fmt(yOut)} ${unit}` : "—"} />
            </>
          )}
        </ResBox>
      </Panel>
    </CalcLayout>
  );
}