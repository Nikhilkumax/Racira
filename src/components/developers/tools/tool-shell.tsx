"use client";
import { ResultInfo } from "./result-info";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { ToolDefinition, ToolResult } from "@/components/developers/tools/registry";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Copy,
  Eraser,
  Download,
  Upload,
  Play,
  AlertTriangle,
  Check,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { toSlug } from "@/lib/utils/slug";
import { decodeUploadedText } from "@/lib/developers/tools/uploaded-text";

export interface ToolShellProps {
  tool: ToolDefinition;
  toolMeta: { name: string; description: string; icon: ReactNode };
  categoryName: string;
  relatedTools: ReactNode;
}

const EMPTY: ToolResult = { output: "" };

export function ToolShell({ tool, toolMeta, categoryName, relatedTools }: ToolShellProps) {
  const [input, setInput] = useState("");
  const [secondInput, setSecondInput] = useState("");
  const [options, setOptions] = useState<Record<string, unknown>>(
    tool.defaultOptions ?? {},
  );
  const [result, setResult] = useState<ToolResult>(EMPTY);
  const [running, setRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [uploadRevision, setUploadRevision] = useState(0);
  const computation = useRef(0);
  const upload = useRef(0);
  useEffect(() => { setHydrated(true); }, []);

  const live = tool.live !== false;
  const isGenerator = tool.mode === "generator";
  const isCustom = tool.mode === "custom";

  const run = useCallback(async () => {
    const version = ++computation.current;
    if (!tool.transform) {
      setResult(EMPTY);
      return;
    }
    setRunning(true);
    try {
      const out = await tool.transform({ input, secondInput, options });
      if (version === computation.current) setResult(out ?? EMPTY);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : String(e);
      if (version === computation.current) setResult({ output: "", error: message });
    } finally {
      if (version === computation.current) setRunning(false);
    }
  }, [tool, input, secondInput, options]);

  // Live mode: debounce computation. Generators run once on mount.
  const firstRun = useRef(true);
  useEffect(() => {
    if (isGenerator) {
      if (firstRun.current) {
        firstRun.current = false;
        run();
      }
      return;
    }
    if (isCustom || !live) return;
    const scheduledVersion = ++computation.current;
    setResult(EMPTY);
    setRunning(true);
    const t = setTimeout(() => { if (scheduledVersion === computation.current) run(); }, 200);
    return () => { clearTimeout(t); computation.current++; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input, secondInput, options, live, isGenerator, isCustom, uploadRevision]);

  const onRunClick = () => run();

  const copyOutput = async () => {
    if (running) { toast.error("Wait for processing to finish"); return; }
    const text = result.output ?? "";
    if (!text && !result.html) {
      toast.error("Nothing to copy");
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Could not copy");
    }
  };

  const onUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const version = ++upload.current;
    computation.current++;
    setResult(EMPTY);
    setRunning(true);
    const reader = new FileReader();
    reader.onload = () => {
      if (version !== upload.current) return;
      try {
        const text = tool.readAs === "dataurl" ? String(reader.result ?? "") : decodeUploadedText(reader.result as ArrayBuffer);
        setInput(text);
        setUploadRevision(value => value + 1);
        toast.success(`Loaded ${file.name}`);
      } catch (error) {
        computation.current++;
        setRunning(false);
        setResult({ output: "", error: error instanceof Error ? error.message : String(error) });
      }
    };
    reader.onerror = () => { if (version === upload.current) { computation.current++; setRunning(false); setResult({output:"",error:"Could not read the selected file"}); } };
    if (tool.readAs === "dataurl") reader.readAsDataURL(file);
    else reader.readAsArrayBuffer(file);
    e.target.value = "";
  };

  const download = () => {
    if (running) { toast.error("Wait for processing to finish"); return; }
    const text = result.output ?? "";
    if (!text && !result.html) {
      toast.error("Nothing to download");
      return;
    }
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${tool.slug}-output.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const Options = tool.options;
  const CustomRenderer = tool.customRenderer;
  const showInput = !isGenerator && !tool.hideInput;
  const showSecondInput = tool.mode === "dual";
  const hasOutput = Boolean(result.output || result.html || result.data);
  const isTextOut = tool.mode === "text" || isGenerator || tool.mode === "dual";
  const isTableOut = tool.mode === "table" && Array.isArray(result.data);

  const categorySlugStr = toSlug(categoryName);

  return (
    <div className="racira-page-container pt-3 pb-8 lg:pb-12">
      <fieldset disabled={!hydrated} aria-label="Developer tool controls" className="min-w-0 border-0 p-0 m-0">
      <nav aria-label="breadcrumb" className="md:hidden flex items-center mb-6">
        <Link href={`/developers/${categorySlugStr}`} className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground hover:text-foreground transition-colors">
          <span aria-hidden="true">←</span>{categoryName}
        </Link>
      </nav>
      <nav aria-label="breadcrumb" className="hidden md:flex items-center flex-wrap text-sm text-muted-foreground mb-6">
        <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
        <ChevronRight className="h-4 w-4 mx-1 opacity-50 shrink-0" />
        <Link href="/developers" className="hover:text-foreground transition-colors">Developers</Link>
        <ChevronRight className="h-4 w-4 mx-1 opacity-50 shrink-0" />
        <Link href={`/developers/${categorySlugStr}`} className="hover:text-foreground transition-colors">
          {categoryName}
        </Link>
        <ChevronRight className="h-4 w-4 mx-1 opacity-50 shrink-0" />
        <span className="text-foreground font-medium">{toolMeta.name}</span>
      </nav>

      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          {toolMeta.icon}
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{toolMeta.name}</h1>
          <p className="mt-1.5 text-muted-foreground max-w-2xl">{toolMeta.description}</p>
        </div>
      </div>

      {Options && (
        <div className="mt-6">
          <Options options={options} setOptions={setOptions} />
        </div>
      )}

      {isCustom && CustomRenderer ? (
        <div className="mt-8">
          <CustomRenderer
            input={input}
            setInput={setInput}
            options={options}
            setOptions={setOptions}
          />
        </div>
      ) : (
        <div
          className="mt-8 rounded-2xl border border-border bg-card overflow-hidden"
          style={{ boxShadow: "var(--card-shadow)" }}
        >
          <div
            className={cn(
              // [&>*]:min-w-0 — panes must be able to shrink below their
              // content's min width (long unbroken output words, wide tables)
              // or they blow the grid track out and get clipped by the card's
              // overflow-hidden on narrow screens.
              "grid divide-y md:divide-y-0 divide-border [&>*]:min-w-0",
              showSecondInput
                ? "md:grid-cols-3 md:divide-x"
                : showInput
                  ? "md:grid-cols-2 md:divide-x"
                  : "grid-cols-1",
            )}
          >
            {showInput && (
              <div className="p-4 sm:p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {tool.inputLabel ?? "Input"}
                  </span>
                  <div className="flex items-center gap-1">
                    <label className="rounded-md p-1.5 text-muted-foreground hover:text-foreground hover:bg-accent cursor-pointer" aria-label="Upload" title="Upload UTF-8 text">
                      <Upload className="h-3.5 w-3.5" />
                      <input type="file" className="hidden" accept={tool.accept} onChange={onUpload} />
                    </label>
                    <button
                      onClick={() => { computation.current++; upload.current++; setRunning(false); setInput(""); setResult(EMPTY); }}
                      className="rounded-md p-1.5 text-muted-foreground hover:text-foreground hover:bg-accent"
                      aria-label="Clear input"
                    >
                      <Eraser className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <textarea
                  value={input}
                  onChange={(e) => { upload.current++; setInput(e.target.value); }}
                  placeholder={tool.placeholder ?? `Paste your input for ${toolMeta.name} here…`}
                  className="w-full h-72 lg:h-96 resize-none rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-mono outline-none focus:border-primary/40 focus:ring-2 focus:ring-primary/20 transition"
                />
              </div>
            )}

            {showSecondInput && (
              <div className="p-4 sm:p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Second input
                  </span>
                  <button
                     onClick={() => setSecondInput("")}
                    className="rounded-md p-1.5 text-muted-foreground hover:text-foreground hover:bg-accent"
                    aria-label="Clear"
                  >
                    <Eraser className="h-3.5 w-3.5" />
                  </button>
                </div>
                <textarea
                  value={secondInput}
                  onChange={(e) => setSecondInput(e.target.value)}
                  placeholder="Paste the second input…"
                  className="w-full h-72 lg:h-96 resize-none rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-mono outline-none focus:border-primary/40 focus:ring-2 focus:ring-primary/20 transition"
                />
              </div>
            )}

            <div className="p-4 sm:p-5 bg-muted/30">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {tool.outputLabel ?? "Output"}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={copyOutput}
                    className="rounded-md p-1.5 text-muted-foreground hover:text-foreground hover:bg-accent"
                    aria-label="Copy output"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    onClick={download}
                    className="rounded-md p-1.5 text-muted-foreground hover:text-foreground hover:bg-accent"
                    aria-label="Download"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <OutputPanel
                result={result}
                running={running}
                hasInput={Boolean(input)}
                isTextOut={isTextOut}
                isTableOut={isTableOut}
                outputLabel={toolMeta.name}
              />
              <ResultInfo info={result.info} running={running} error={result.error} />
            </div>
          </div>

          <div className="border-t border-border px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2 bg-muted/20">
            <div className="text-xs text-muted-foreground">
              Runs entirely in your browser. No data leaves your device.
            </div>
            <div className="flex items-center gap-2">
              {(showInput || showSecondInput) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => { computation.current++; upload.current++; setRunning(false); setInput(""); setSecondInput(""); setResult(EMPTY); }}
                >
                  <Eraser className="h-4 w-4" />
                  Reset
                </Button>
              )}
              {isGenerator && (
                <Button size="sm" onClick={onRunClick} disabled={running}>
                  <Play className="h-4 w-4" />
                  Generate
                </Button>
              )}
              {!isGenerator && !live && (
                <Button size="sm" onClick={onRunClick} disabled={running}>
                  <Play className="h-4 w-4" />
                  Run
                </Button>
              )}
              {isGenerator && (
                <Button size="sm" variant="outline" onClick={onRunClick} disabled={running}>
                  <Play className="h-4 w-4" />
                  Regenerate
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {relatedTools}
      </fieldset>
    </div>
  );
}

function OutputPanel({
  result,
  running,
  hasInput,
  isTextOut,
  isTableOut,
  outputLabel,
}: {
  result: ToolResult;
  running: boolean;
  hasInput: boolean;
  isTextOut: boolean;
  isTableOut: boolean;
  outputLabel: string;
}) {
  if (result.error) {
    return (
      <div className="w-full h-72 lg:h-96 rounded-xl border border-destructive/40 bg-destructive/5 px-3 py-2.5 overflow-auto text-sm font-mono text-destructive flex gap-2">
        <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
        <pre className="whitespace-pre-wrap break-words">{result.error}</pre>
      </div>
    );
  }
  if (running) {
    return (
      <div className="w-full h-72 lg:h-96 rounded-xl border border-dashed border-border bg-background flex items-center justify-center text-sm text-muted-foreground">
        Computing…
      </div>
    );
  }
  if (isTextOut && result.html) {
    return (
      <div
        className="w-full h-72 lg:h-96 rounded-xl border border-border bg-background px-3 py-2.5 overflow-auto text-sm"
        dangerouslySetInnerHTML={{ __html: result.html }}
      />
    );
  }
  if (isTextOut && result.output) {
    return (
      <pre className="w-full h-72 lg:h-96 rounded-xl border border-border bg-background px-3 py-2.5 overflow-auto text-sm font-mono whitespace-pre-wrap break-words">
        {result.output}
      </pre>
    );
  }
  if (isTableOut) {
    return <TableOut data={result.data as Record<string, unknown>[]} />;
  }
  return (
    <div className="w-full h-72 lg:h-96 rounded-xl border border-dashed border-border bg-background flex items-center justify-center text-sm text-muted-foreground">
      {hasInput ? `Output for ${outputLabel} will appear here` : "Enter input to see results"}
    </div>
  );
}

function TableOut({ data }: { data: Record<string, unknown>[] }) {
  const columns = useMemo(() => {
    const set = new Set<string>();
    for (const row of data) Object.keys(row).forEach((k) => set.add(k));
    return Array.from(set);
  }, [data]);
  if (!data.length) return null;
  return (
    <div className="w-full h-72 lg:h-96 rounded-xl border border-border bg-background overflow-auto scroll-shadow-x [--scroll-surface:hsl(var(--background))]">
      <table className="w-full text-xs">
        <thead className="sticky top-0 bg-muted">
          <tr>
            {columns.map((c) => (
              <th key={c} className="text-left px-3 py-2 font-semibold border-b border-border whitespace-nowrap">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i} className="hover:bg-accent/40">
              {columns.map((c) => (
                <td key={c} className="px-3 py-1.5 border-b border-border/50 align-top font-mono">
                  {formatCell(row[c])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function formatCell(v: unknown): string {
  if (v === null || v === undefined) return "";
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
}
