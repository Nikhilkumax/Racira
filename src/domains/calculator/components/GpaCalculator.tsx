"use client";

import React, { useState } from "react";
import { readCalculatorNumber } from "../lib/read-number";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";
import PopularCalculators from "@/components/PopularCalculators";
import { ChevronDown, RotateCcw, Plus, X } from "lucide-react";

interface CourseRow {
  id: number;
  name: string;
  credits: number;
  letter: string;
}

interface GpaInputs {
  courses: CourseRow[];
  priorGpa: number;
  priorCredits: number;
  upcomingCredits: number;
  expectedGpa: number;
}

const GRADE_POINTS: { letter: string; points: number }[] = [
  { letter: "A+", points: 4.0 },
  { letter: "A", points: 4.0 },
  { letter: "A−", points: 3.7 },
  { letter: "B+", points: 3.3 },
  { letter: "B", points: 3.0 },
  { letter: "B−", points: 2.7 },
  { letter: "C+", points: 2.3 },
  { letter: "C", points: 2.0 },
  { letter: "C−", points: 1.7 },
  { letter: "D+", points: 1.3 },
  { letter: "D", points: 1.0 },
  { letter: "D−", points: 0.7 },
  { letter: "F", points: 0.0 },
];

const DEFAULT_COURSES: CourseRow[] = [
  { id: 1, name: "Calculus I", credits: 4, letter: "A−" },
  { id: 2, name: "English Composition", credits: 3, letter: "B+" },
  { id: 3, name: "Chemistry", credits: 4, letter: "B" },
  { id: 4, name: "History", credits: 3, letter: "A" },
];

export const DEFAULTS: GpaInputs = {
  courses: DEFAULT_COURSES,
  priorGpa: 3.2,
  priorCredits: 30,
  upcomingCredits: 15,
  expectedGpa: 3.5,
};

const fmt = (v: number, d = 2) =>
  Number.isFinite(v) ? v.toLocaleString(undefined, { minimumFractionDigits: d, maximumFractionDigits: d }) : "—";

const pointsFor = (letter: string): number => {
  const found = GRADE_POINTS.find((g) => g.letter === letter);
  return found ? found.points : 0;
};

interface CourseDetail {
  name: string;
  credits: number;
  letter: string;
  points: number;
  qualityPoints: number;
}

interface GpaResult {
  valid: boolean;
  errorMsg: string;
  termCredits: number;
  termQualityPoints: number;
  termGpa: number;
  totalCredits: number;
  cumulativeGpa: number;
  cumulativeQualityPoints: number;
  projectedGpa: number;
  projectedCredits: number;
  bestCaseGpa: number;
  worstCaseGpa: number;
  details: CourseDetail[];
  scale: { letter: string; points: number }[];
}

export function computeGpa(input: GpaInputs): GpaResult {
  const { courses, priorGpa, priorCredits, upcomingCredits, expectedGpa } = input;

  const blank: GpaResult = {
    valid: false,
    errorMsg: "",
    termCredits: 0,
    termQualityPoints: 0,
    termGpa: 0,
    totalCredits: 0,
    cumulativeGpa: 0,
    cumulativeQualityPoints: 0,
    projectedGpa: 0,
    projectedCredits: 0,
    bestCaseGpa: 0,
    worstCaseGpa: 0,
    details: [],
    scale: [],
  };

  if (courses.length === 0) {
    return { ...blank, errorMsg: "Add at least one course to calculate a grade point average." };
  }
  if (courses.some((c) => !Number.isFinite(c.credits) || c.credits <= 0 || c.credits > 100)) {
    return { ...blank, errorMsg: "Every course needs a credit value greater than zero and no greater than 100." };
  }
  if (![priorCredits, upcomingCredits].every(credits => Number.isFinite(credits) && credits >= 0 && credits <= 10000)) {
    return { ...blank, errorMsg: "Enter prior and upcoming credits from 0 to 10,000." };
  }
  if (![priorGpa, expectedGpa].every(gpa => Number.isFinite(gpa) && gpa >= 0 && gpa <= 4)) {
    return { ...blank, errorMsg: "Enter prior and expected GPAs on a 0–4 scale." };
  }
  if (courses.some(course => !GRADE_POINTS.some(grade => grade.letter === course.letter))) {
    return { ...blank, errorMsg: "Choose a letter grade for each course." };
  }

  const details: CourseDetail[] = courses.map((c) => {
    const points = pointsFor(c.letter);
    return {
      name: c.name || "Course",
      credits: c.credits,
      letter: c.letter,
      points,
      qualityPoints: points * c.credits,
    };
  });

  const termCredits = details.reduce((p, c) => p + c.credits, 0);
  const termQualityPoints = details.reduce((p, c) => p + c.qualityPoints, 0);
  const termGpa = termCredits > 0 ? termQualityPoints / termCredits : 0;

  const totalCredits = termCredits + priorCredits;
  const cumulativeQualityPoints = termQualityPoints + priorGpa * priorCredits;
  const cumulativeGpa = totalCredits > 0 ? cumulativeQualityPoints / totalCredits : 0;

  const projectedCredits = totalCredits + upcomingCredits;
  const projectedGpa =
    projectedCredits > 0
      ? (cumulativeQualityPoints + expectedGpa * upcomingCredits) / projectedCredits
      : 0;

  const bestCaseGpa = projectedCredits > 0 ? (cumulativeQualityPoints + 4 * upcomingCredits) / projectedCredits : 0;
  const worstCaseGpa = projectedCredits > 0 ? cumulativeQualityPoints / projectedCredits : 0;

  return {
    valid: true,
    errorMsg: "",
    termCredits: termCredits,
    termQualityPoints: termQualityPoints,
    termGpa: termGpa,
    totalCredits: totalCredits,
    cumulativeGpa: cumulativeGpa,
    cumulativeQualityPoints: cumulativeQualityPoints,
    projectedGpa: projectedGpa,
    projectedCredits: projectedCredits,
    bestCaseGpa: bestCaseGpa,
    worstCaseGpa: worstCaseGpa,
    details,
    scale: GRADE_POINTS,
  };
}

const inputClass =
  "h-9 min-w-0 w-full rounded-md border border-input bg-background px-2.5 text-sm shadow-sm outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-foreground";

interface CompactInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  onEnter?: () => void;
  hint?: string;
  type?: string;
  min?: string;
  suffix?: string;
  tooltip?: string;
}

const CompactInput = ({ id, label, value, onChange, onEnter, hint, type = "number", min, suffix, tooltip }: CompactInputProps) => (
  <div className="flex flex-col">
    <label htmlFor={id} className="flex items-center text-sm font-semibold text-foreground mb-1" title={tooltip}>
      {label}
    </label>
    <div className="relative w-full flex items-center rounded-md border border-input bg-background overflow-hidden h-9 shadow-sm focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all">
      <input
        id={id}
        type={type}
        value={value}
        min={min}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && onEnter) onEnter();
        }}
        className="w-full h-full px-3 py-1 text-base bg-transparent outline-none focus:outline-none border-none text-foreground"
      />
      {suffix && (
        <span className="pr-3 pl-1 text-sm text-muted-foreground select-none pointer-events-none shrink-0">{suffix}</span>
      )}
    </div>
    {hint && <p className="text-[11px] text-muted-foreground mt-1">{hint}</p>}
  </div>
);

const SubSection = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div>
    <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2 font-bold">{title}</div>
    {children}
  </div>
);

export default function GpaCalculator() {
  const [courses, setCourses] = useState<CourseRow[]>(DEFAULT_COURSES);
  const [priorGpa, setPriorGpa] = useState(String(DEFAULTS.priorGpa));
  const [priorCredits, setPriorCredits] = useState(String(DEFAULTS.priorCredits));
  const [upcomingCredits, setUpcomingCredits] = useState(String(DEFAULTS.upcomingCredits));
  const [expectedGpa, setExpectedGpa] = useState(String(DEFAULTS.expectedGpa));
  const [showAdv, setShowAdv] = useState(false);

  const getInputs = (): GpaInputs => ({
    courses,
    priorGpa: readCalculatorNumber(priorGpa),
    priorCredits: readCalculatorNumber(priorCredits),
    upcomingCredits: readCalculatorNumber(upcomingCredits),
    expectedGpa: readCalculatorNumber(expectedGpa),
  });

  const [calcInputs, setCalcInputs] = useState<GpaInputs>(() => DEFAULTS);
  const [results, setResults] = useState<GpaResult>(() => computeGpa(DEFAULTS));

  const runCalculate = () => {
    const inputs = getInputs();
    setCalcInputs(inputs);
    setResults(computeGpa(inputs));
  };

  const reset = () => {
    setCourses(DEFAULT_COURSES);
    setPriorGpa(String(DEFAULTS.priorGpa));
    setPriorCredits(String(DEFAULTS.priorCredits));
    setUpcomingCredits(String(DEFAULTS.upcomingCredits));
    setExpectedGpa(String(DEFAULTS.expectedGpa));
    setShowAdv(false);
    setCalcInputs(DEFAULTS);
    setResults(computeGpa(DEFAULTS));
  };

  const updateCourse = (id: number, patch: Partial<CourseRow>) => {
    setCourses((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  const addCourse = () => {
    setCourses((prev) => [
      ...prev,
      { id: prev.length > 0 ? Math.max(...prev.map((c) => c.id)) + 1 : 1, name: "New Course", credits: 3, letter: "B" },
    ]);
  };

  const removeCourse = (id: number) => {
    setCourses((prev) => (prev.length > 1 ? prev.filter((c) => c.id !== id) : prev));
  };


  return (
    <>
      <div className="racira-page-container py-4">


        <div className="grid grid-cols-1 lg:grid-cols-[460px_minmax(0,1fr)] gap-6 items-start">
          {/* LEFT: INPUTS */}
          <div className="card-calculator flex flex-col gap-3 !p-4 shadow-sm border border-border bg-card !overflow-visible">
            <SubSection title="Courses">
              <div className="flex flex-col gap-2">
                {courses.map((course) => (
                  <div key={course.id} className="grid grid-cols-[minmax(0,1fr)_64px_64px_32px] gap-2 items-center">
                    <input
                      type="text"
                      value={course.name}
                      onChange={(e) => updateCourse(course.id, { name: e.target.value })}
                      className={inputClass}
                    />
                    <input
                      type="number"
                      value={Number.isFinite(course.credits) ? course.credits : ""}
                      min="0"
                      step="any"
                      onChange={(e) => updateCourse(course.id, { credits: readCalculatorNumber(e.target.value) })}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") runCalculate();
                      }}
                      className={inputClass}
                    />
                    <select
                      value={course.letter}
                      onChange={(e) => updateCourse(course.id, { letter: e.target.value })}
                      className={inputClass}
                    >
                      {GRADE_POINTS.map((g) => (
                        <option key={g.letter} value={g.letter}>
                          {g.letter}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => removeCourse(course.id)}
                      aria-label="Remove course"
                      className="h-9 w-8 rounded-md border border-border bg-background hover:bg-secondary text-muted-foreground flex items-center justify-center transition-colors"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addCourse}
                  className="mt-1 flex items-center justify-center gap-1.5 h-8 rounded-md border border-dashed border-border bg-background hover:bg-secondary text-sm font-semibold text-primary transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Course
                </button>
                <p className="text-[11px] text-muted-foreground">Columns: course name, credits, letter grade.</p>
              </div>
            </SubSection>

            {/* ADVANCED OPTIONS */}
            <div>
              <button
                type="button"
                onClick={() => setShowAdv(!showAdv)}
                className="flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline mt-1 focus:outline-none"
              >
                Advanced Options
                <ChevronDown className={`h-3 w-3 transition-transform ${showAdv ? "rotate-180" : ""}`} />
              </button>

              {showAdv && (
                <div className="flex flex-col gap-4 p-4 rounded-lg bg-secondary/20 border border-border mt-3 animate-fade-in-up !overflow-visible">
                  <SubSection title="Prior Record">
                    <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-3">
                      <CompactInput
                        id="prior-gpa"
                        label="Prior Cumulative GPA"
                        value={priorGpa}
                        onChange={setPriorGpa}
                        onEnter={runCalculate}
                        tooltip="GPA from earlier terms, on the same four point scale."
                      />
                      <CompactInput
                        id="prior-credits"
                        label="Prior Credits"
                        value={priorCredits}
                        onChange={setPriorCredits}
                        onEnter={runCalculate}
                        suffix="cr"
                        tooltip="Total credits completed before this term."
                      />
                    </div>
                  </SubSection>
                  <SubSection title="Next Term Projection">
                    <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-3">
                      <CompactInput
                        id="upcoming-credits"
                        label="Upcoming Credits"
                        value={upcomingCredits}
                        onChange={setUpcomingCredits}
                        onEnter={runCalculate}
                        suffix="cr"
                        tooltip="Credits you plan to take next."
                      />
                      <CompactInput
                        id="expected-gpa"
                        label="Expected GPA"
                        value={expectedGpa}
                        onChange={setExpectedGpa}
                        onEnter={runCalculate}
                        tooltip="The GPA you expect to earn over those credits."
                      />
                    </div>
                  </SubSection>
                </div>
              )}
            </div>

            {/* BUTTONS */}
            <div className="flex gap-2.5 mt-2">
              <button
                type="button"
                onClick={runCalculate}
                className="flex-1 flex items-center justify-center gap-1.5 rounded-md bg-primary hover:bg-primary/95 text-primary-foreground font-bold h-10 text-base transition-all active:scale-[0.98] shadow-sm"
              >
                Calculate
              </button>
              <button
                type="button"
                onClick={reset}
                aria-label="Reset"
                className="h-10 w-10 rounded-md border border-border bg-background hover:bg-secondary text-muted-foreground transition-colors flex items-center justify-center shrink-0 shadow-sm"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* RIGHT: RESULTS PANEL */}
          <div className="flex flex-col gap-3 lg:sticky lg:top-6 lg:self-start">
            {!results.valid && (
              <div className="bg-destructive/10 border-l-4 border-destructive rounded-lg p-5">
                <div className="text-sm font-bold text-destructive mb-1 uppercase tracking-wider">Check your inputs</div>
                <div className="text-base font-medium text-foreground">{results.errorMsg}</div>
              </div>
            )}

            {/* PRIMARY RESULT CARD */}
            <div className="bg-primary/10 border-l-4 border-primary rounded-lg p-5 text-center relative overflow-hidden">
              <div className="text-[13px] font-bold text-primary mb-1 uppercase tracking-wider">Term GPA</div>
              <div className="text-4xl font-extrabold text-foreground mb-1 tracking-tight">
                {results.valid ? fmt(results.termGpa, 3) : "—"}
              </div>
              <div className="text-sm text-muted-foreground font-medium">
                {results.valid
                  ? `${fmt(results.termCredits, 0)} credits and ${fmt(results.termQualityPoints, 1)} quality points`
                  : "Fix the highlighted inputs to see an answer"}
              </div>
            </div>

            {/* 3-STAT BAR */}
            <div className="flex items-center justify-between px-4 py-3 bg-secondary/30 border border-border rounded-lg text-sm">
              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Cumulative GPA</span>
                <span className="font-extrabold text-foreground">
                  {results.valid ? fmt(results.cumulativeGpa, 3) : "—"}
                </span>
              </div>
              <div className="w-px h-8 bg-border"></div>
              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Total Credits</span>
                <span className="font-extrabold text-foreground">{results.valid ? fmt(results.totalCredits, 1) : "—"}</span>
              </div>
              <div className="w-px h-8 bg-border"></div>
              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Projected</span>
                <span className="font-extrabold text-foreground">
                  {results.valid ? fmt(results.projectedGpa, 3) : "—"}
                </span>
              </div>
            </div>

            {/* COURSE TABLE */}
            {results.valid && <CopyCalculatorResult text={`Term GPA: ${fmt(results.termGpa)}; cumulative GPA: ${fmt(results.cumulativeGpa)}; projected GPA: ${fmt(results.projectedGpa)}`} />}
            <div className="overflow-x-auto rounded-lg border border-border bg-card">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-secondary/40 border-b border-border text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                    <th className="p-2.5 pl-3">Course</th>
                    <th className="p-2.5 text-right">Credits</th>
                    <th className="p-2.5 text-right">Grade</th>
                    <th className="p-2.5 text-right">Points</th>
                    <th className="p-2.5 pr-3 text-right w-[120px]">Quality Pts</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {results.details.map((row) => (
                    <tr key={row.name} className="hover:bg-secondary/20 transition-colors">
                      <td className="p-2.5 pl-3 font-semibold text-foreground">{row.name}</td>
                      <td className="p-2.5 text-right text-foreground">{fmt(row.credits, 1)}</td>
                      <td className="p-2.5 text-right text-foreground">{row.letter}</td>
                      <td className="p-2.5 text-right text-foreground">{fmt(row.points, 1)}</td>
                      <td className="p-2.5 pr-3 text-right text-foreground">{fmt(row.qualityPoints, 2)}</td>
                    </tr>
                  ))}
                  <tr className="font-bold bg-secondary/30 border-t border-border">
                    <td className="p-2.5 pl-3 text-foreground">Term total</td>
                    <td className="p-2.5 text-right text-foreground">{fmt(results.termCredits, 1)}</td>
                    <td className="p-2.5 text-right text-foreground">—</td>
                    <td className="p-2.5 text-right text-foreground">{fmt(results.termGpa, 3)}</td>
                    <td className="p-2.5 pr-3 text-right text-emerald-600">{fmt(results.termQualityPoints, 2)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* SCALE TABLE */}
            <div className="overflow-x-auto rounded-lg border border-border bg-card">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-secondary/40 border-b border-border text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                    <th className="p-2.5 pl-3">Letter</th>
                    <th className="p-2.5 pr-3 text-right w-[140px]">Grade Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {results.scale.map((row) => (
                    <tr key={row.letter} className="hover:bg-secondary/20 transition-colors">
                      <td className="p-2.5 pl-3 font-semibold text-foreground">{row.letter}</td>
                      <td className="p-2.5 pr-3 text-right text-foreground">{fmt(row.points, 1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* SUMMARY STATISTICS */}
            <div className="bg-muted/30 rounded-lg p-5">
              <div className="text-xs uppercase tracking-wide text-muted-foreground mb-3 font-bold">
                Summary Statistics
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Courses Entered</span>
                  <span className="text-base font-bold text-foreground">{calcInputs.courses.length}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Prior GPA</span>
                  <span className="text-base font-bold text-foreground">{fmt(calcInputs.priorGpa, 3)}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Prior Credits</span>
                  <span className="text-base font-bold text-foreground">{fmt(calcInputs.priorCredits, 1)}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Cumulative Quality Points</span>
                  <span className="text-base font-bold text-foreground">{fmt(results.cumulativeQualityPoints, 1)}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Best Possible Next Term</span>
                  <span className="text-base font-bold text-foreground">{fmt(results.bestCaseGpa, 3)}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Worst Possible Next Term</span>
                  <span className="text-base font-bold text-foreground">{fmt(results.worstCaseGpa, 3)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <PopularCalculators exclude="/calculator/gpa-calculator" />
      </div>
    </>
  );
}
