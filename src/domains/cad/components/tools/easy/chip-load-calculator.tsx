"use client";

import { useState } from "react";
import { cadNumber } from "../shared/numbers";
import { CalcLayout, FormGrid, Num, Panel, PanelTitle, Res, ResBox, fmtTrim } from "./ui";

export default function ChipLoadCalculator() {
  const [feed, setFeed] = useState("600");
  const [rpm, setRpm] = useState("8000");
  const [flutes, setFlutes] = useState("2");
  const [diameter, setDiameter] = useState("6");
  const [width, setWidth] = useState("3");
  const [depth, setDepth] = useState("6");
  const [minimum, setMinimum] = useState("");
  const [maximum, setMaximum] = useState("");

  const [f, n, z, d, ae, ap, low, high] =
    [feed, rpm, flutes, diameter, width, depth, minimum, maximum].map(cadNumber);
  const valid = f > 0 && n > 0 && Number.isSafeInteger(z) && z > 0;
  const engagementValid = d > 0 && ae >= 0 && ae <= d && ap >= 0;
  const fz = valid ? f / (n * z) : NaN;
  const mrr = valid && engagementValid ? ae * ap * f : NaN;
  const checking = minimum.trim() !== "" || maximum.trim() !== "";
  const rangeValid = low >= 0 && high > 0 && high >= low;
  const status = !valid || !checking || !rangeValid ? "—"
    : fz < low ? "Below entered range" : fz > high ? "Above entered range" : "Within entered range";

  return (
    <CalcLayout>
      <Panel>
        <PanelTitle>Programmed cutting conditions</PanelTitle>
        <FormGrid>
          <Num name="feed" label="Feed rate" unit="mm/min" value={feed} onChange={setFeed} />
          <Num name="rpm" label="Spindle speed" unit="rev/min" value={rpm} onChange={setRpm} />
          <Num name="flutes" label="Flutes (teeth)" value={flutes} onChange={setFlutes} />
          <Num name="dia" label="Cutter diameter" unit="mm" value={diameter} onChange={setDiameter} />
          <Num name="ae" label="Radial engagement" unit="mm" value={width} onChange={setWidth} />
          <Num name="ap" label="Axial depth" unit="mm" value={depth} onChange={setDepth} />
          <Num name="min" label="Reference chip load minimum" unit="mm/tooth" value={minimum} onChange={setMinimum} />
          <Num name="max" label="Reference chip load maximum" unit="mm/tooth" value={maximum} onChange={setMaximum} />
        </FormGrid>
        <p className="mt-3 text-xs text-muted-foreground">
          The reference range is optional. Enter both limits from the cutter manufacturer for your material and operation.
        </p>
      </Panel>
      <Panel>
        <PanelTitle>Result</PanelTitle>
        <ResBox>
          <Res name="fz" label="Programmed feed per tooth" value={valid ? `${fmtTrim(fz, 6)} mm/tooth` : "—"} />
          <Res name="mrr" label="Material removal rate" value={Number.isFinite(mrr) ? `${fmtTrim(mrr, 3)} mm³/min` : "—"} />
          <Res name="check" label="Reference range check" value={status} />
        </ResBox>
        <div role="status" className="mt-3 space-y-2 text-xs text-muted-foreground">
          {!valid && <p>Enter positive feed and RPM and a positive whole flute count.</p>}
          {!engagementValid && <p>For removal rate, enter a positive diameter, a nonnegative depth, and radial engagement between zero and the diameter.</p>}
          {checking && !rangeValid && <p>Enter both reference limits. Use a nonnegative minimum and a positive maximum at least as large.</p>}
          <p>A qualified professional must check cutting parameters before use on a machine.</p>
        </div>
      </Panel>
    </CalcLayout>
  );
}
