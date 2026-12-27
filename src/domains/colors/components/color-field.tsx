"use client";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isCompleteHex, isCompleteHex8, isValidColor, toHex, toHex8 } from "@/domains/colors/lib/color";

function normalizeHex(value: string, allowAlpha: boolean) {
  return allowAlpha && isCompleteHex8(value) ? toHex8(value) : toHex(value);
}

export function ColorField({
  value,
  onChange,
  label = "Color",
  id,
  allowAlpha = false,
}: {
  value: string;
  onChange: (v: string) => void;
  label?: string;
  id?: string;
  allowAlpha?: boolean;
}) {
  const [text, setText] = useState(value);
  // The draft text is only replaced when the colour changed from elsewhere;
  // if the current text already decodes to this colour it is what this field
  // just committed, so the raw typing stays put.
  useEffect(() => {
    setText((prev) =>
      isValidColor(prev) && normalizeHex(prev, allowAlpha) === normalizeHex(value, allowAlpha)
        ? prev
        : value
    );
  }, [value, allowAlpha]);

  const isAccepted = (draft: string) => isCompleteHex(draft) || (allowAlpha && isCompleteHex8(draft));

  // Keep the raw draft in the field and commit only a complete 3- or 6-digit
  // hex. culori also parses partial forms such as "#9999", so committing on
  // every keystroke would normalize a half-typed value into a full colour and
  // push it back over the text mid-edit.
  function commit(v: string) {
    setText(v);
    if (isAccepted(v)) onChange(normalizeHex(v, allowAlpha));
  }

  const error = text.trim() === ""
    ? "Enter a hex color (e.g. #3B82F6)"
    : !isAccepted(text)
      ? allowAlpha
        ? "Invalid color — use 3, 6, or 8-digit HEX (e.g. #3B82F6 or #3B82F680)"
        : "Invalid color — use 3 or 6-digit HEX (e.g. #3B82F6 or #F00)"
      : null;

  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={toHex(value)}
          onChange={(e) => { setText(e.target.value); onChange(e.target.value); }}
          className="h-10 w-12 cursor-pointer rounded-md border border-input bg-background"
        />
        <Input
          id={id}
          value={text}
          onChange={(e) => commit(e.target.value)}
          aria-invalid={Boolean(error)}
          className="font-mono uppercase"
        />
      </div>
      {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
