"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Maximize2, Minimize2, Trash2 } from "lucide-react";
import { wordTokens, sentenceTokens } from "@/domains/writing/lib/text/tokenize";
import { DEFAULT_WPM, formatDuration } from "@/domains/writing/lib/text/stats";
import { DownloadButton } from "./ui";

const STORAGE_KEY = "racira.dfw.draft";

export function DistractionFreeEditor() {
  const [text, setText] = useState("");
  const [focusMode, setFocusMode] = useState(false);
  const [storage, setStorage] = useState<"loading" | "ready" | "unavailable">("loading");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const exitRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    try {
      setText(localStorage.getItem(STORAGE_KEY) ?? "");
      setStorage("ready");
    } catch {
      setStorage("unavailable");
    }
  }, []);

  useEffect(() => {
    const frame = frameRef.current;
    if (!focusMode || !frame) return;
    const viewport = window.visualViewport;
    const overflow = document.body.style.overflow;
    const fit = () => {
      frame.style.top = `${viewport?.offsetTop ?? 0}px`;
      frame.style.height = `${viewport?.height ?? window.innerHeight}px`;
    };
    document.body.style.overflow = "hidden";
    fit();
    viewport?.addEventListener("resize", fit);
    viewport?.addEventListener("scroll", fit);
    window.addEventListener("resize", fit);
    return () => {
      document.body.style.overflow = overflow;
      frame.style.removeProperty("top");
      frame.style.removeProperty("height");
      viewport?.removeEventListener("resize", fit);
      viewport?.removeEventListener("scroll", fit);
      window.removeEventListener("resize", fit);
    };
  }, [focusMode]);

  const exitFocus = () => {
    textareaRef.current?.blur();
    setFocusMode(false);
    toggleRef.current?.focus({ preventScroll: true });
  };

  const stats = useMemo(() => {
    const words = wordTokens(text).length;
    return { words, chars: text.length, sentences: sentenceTokens(text).length };
  }, [text]);

  const updateDraft = (draft: string) => {
    setText(draft);
    try {
      localStorage.setItem(STORAGE_KEY, draft);
      setStorage("ready");
    } catch {
      setStorage("unavailable");
    }
  };

  const clear = () => {
    if (confirm("Clear the current draft? This cannot be undone.")) {
      updateDraft("");
      textareaRef.current?.focus();
    }
  };

  return (
    <div className="flex flex-col py-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          {/* The page shell (ToolPageHeader) renders the single page h1, so
              this is a plain paragraph, not a second heading. */}
          <p className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Distraction-Free Writing Editor
          </p>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Just you and the words. Autosaves locally as you type.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            ref={toggleRef}
            aria-pressed={focusMode}
            onClick={() => {
              if (focusMode) exitFocus();
              else {
                setFocusMode(true);
                textareaRef.current?.focus({ preventScroll: true });
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium transition hover:border-primary/40"
          >
            {focusMode ? (
              <>
                <Minimize2 className="h-4 w-4" /> Exit focus
              </>
            ) : (
              <>
                <Maximize2 className="h-4 w-4" /> Focus mode
              </>
            )}
          </button>
          <DownloadButton text={text} filename="draft.txt" />
          <button
            onClick={clear}
            disabled={!text}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-muted-foreground transition hover:border-destructive/40 hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" /> Clear
          </button>
        </div>
      </div>

      <div
        ref={frameRef}
        role={focusMode ? "dialog" : undefined}
        aria-modal={focusMode || undefined}
        aria-label={focusMode ? "Focused writing" : undefined}
        onKeyDown={focusMode ? (event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            exitFocus();
          } else if (event.key === "Tab") {
            event.preventDefault();
            if (event.target === textareaRef.current) exitRef.current?.focus();
            else textareaRef.current?.focus({ preventScroll: true });
          }
        } : undefined}
        className={`relative rounded-2xl border border-border bg-card transition ${
          focusMode
            ? "!fixed inset-x-0 top-0 z-[60] m-0 flex h-[100dvh] flex-col rounded-none border-0 bg-background pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] transition-none"
            : ""
        }`}
      >
        {focusMode && (
          <button
            ref={exitRef}
            onClick={exitFocus}
            className="m-3 inline-flex shrink-0 items-center gap-1.5 self-end rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium"
          >
            <Minimize2 className="h-4 w-4" /> Exit focus
          </button>
        )}
        <textarea
          ref={textareaRef}
          aria-label="Draft"
          spellCheck={false}
          disabled={storage === "loading"}
          value={text}
          onChange={(e) => updateDraft(e.target.value)}
          placeholder="Start writing…"
          className={`block w-full resize-none bg-transparent text-lg leading-relaxed outline-none placeholder:text-muted-foreground/60 ${
            focusMode
              ? "min-h-0 flex-1 overflow-y-auto px-4 py-2 sm:px-6"
              : "min-h-[60vh] p-4 sm:p-8"
          }`}
        />
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
        <div className="flex flex-wrap gap-x-5 gap-y-1">
          <Stat label="Words" value={stats.words} />
          <Stat label="Characters" value={stats.chars} />
          <Stat label="Sentences" value={stats.sentences} />
          <Stat label="Read time" value={formatDuration((stats.words / DEFAULT_WPM) * 60)} />
        </div>
        <span role="status" className="text-xs">{
          storage === "loading" ? "Loading local draft…" :
            storage === "unavailable" ? "Local saving unavailable. Download your draft to keep it." : "Autosaved locally"
        }</span>
      </div>
    </div>
  );
}

// Default export so `next/dynamic` can load it straight from the per-tool
// component map (WRITING_TOOL_COMPONENTS) without a `.then(m => m.X)` hop.
export default DistractionFreeEditor;

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <span>
      <span className="font-semibold text-foreground">{value}</span>{" "}
      <span>{label.toLowerCase()}</span>
    </span>
  );
}
