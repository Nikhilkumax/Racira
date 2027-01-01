"use client";

import { useState } from "react";

export function CopyCalculatorResult({ text }: { text: string }) {
  const [feedback, setFeedback] = useState<{ text: string; message: string }>();

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setFeedback({ text, message: "Copied" });
    } catch {
      setFeedback({ text, message: "Clipboard unavailable. Select the result to copy it." });
    }
  }

  return (
    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <button type="button" onClick={copy} className="text-sm font-medium text-primary underline">
        Copy result
      </button>
      <span role="status" className="text-sm text-muted-foreground">
        {feedback?.text === text ? feedback.message : ""}
      </span>
    </div>
  );
}
