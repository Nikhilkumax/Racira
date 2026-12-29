import React from "react";

export function ResultInfo({ info, running, error }: { info?: string; running: boolean; error?: string }) {
  if (running || error || !info) return null;
  return <p role="status" data-testid="tool-result-info" className="mt-3 whitespace-pre-wrap break-words text-xs text-muted-foreground">{info}</p>;
}
