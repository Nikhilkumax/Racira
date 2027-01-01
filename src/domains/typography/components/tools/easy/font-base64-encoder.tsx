"use client";

import { useRef, useState } from "react";
import { Btn, CodeOut, InputMessage, Panel, PanelTitle, Res, ResBox, Sel, TextInput, fmt } from "../ui";
import { detectFont, encodeBase64, FONT_FILE_LIMIT, quoteCss } from "../encoding";

const MIMES = [
  { value: "auto", label: "Detect from file contents" },
  { value: "font/woff2", label: "font/woff2" },
  { value: "font/woff", label: "font/woff" },
  { value: "font/ttf", label: "font/ttf" },
  { value: "font/otf", label: "font/otf" },
];

/**
 * Font Base64 Encoder — reads a font file locally in the browser and emits a
 * `data:` URI that can be pasted straight into `src: url(...)`. The panel
 * reports the base64 inflation (~33% over the binary) so the cost of inlining
 * a font is visible before it is committed to a stylesheet. Nothing is
 * uploaded — the file is read and decoded locally.
 */
export default function FontBase64Encoder() {
  const [name, setName] = useState("");
  const [mime, setMime] = useState("auto");
  const [data, setData] = useState<{ base64: string; mime: string; format: string; bytes: number }>();
  const [status, setStatus] = useState("");
  const [family, setFamily] = useState("My Font");
  const inputRef = useRef<HTMLInputElement | null>(null);
  const selection = useRef(0);

  const effectiveMime = mime === "auto" ? data?.mime : mime;
  const dataUri = data ? `data:${effectiveMime};base64,${data.base64}` : "";
  const mismatch = data && mime !== "auto" && mime !== data.mime;

  const css = data && family.trim() && !mismatch
    ? `@font-face {
  font-family: ${quoteCss(family.trim())};
  src: url("${dataUri}") format("${data.format}");
  font-display: swap;
}`
    : "";

  async function readFile(file: File) {
    const id = ++selection.current;
    setName(file.name);
    setData(undefined);
    setStatus("Reading font…");
    try {
      if (file.size === 0 || file.size > FONT_FILE_LIMIT) throw new Error("Choose a non-empty font file of up to 1 MiB.");
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      const format = detectFont(bytes);
      if (!format) throw new Error("Choose a valid WOFF2, WOFF, TrueType, or OpenType font.");
      try {
        await new FontFace("RaciraFontValidation", buffer).load();
      } catch {
        throw new Error("The font could not be decoded. Choose an intact supported font.");
      }
      if (id !== selection.current) return;
      setData({ ...format, bytes: bytes.length, base64: encodeBase64(bytes) });
      setStatus("");
    } catch (error) {
      if (id === selection.current) setStatus(error instanceof Error ? error.message : "The font could not be read.");
    }
  }

  const excerpt = (value: string) => value.length > 1024 ? `${value.slice(0, 1024)}…\n(Display shortened. Copy or download for the full value.)` : value;
  const download = () => {
    const url = URL.createObjectURL(new Blob([css], { type: "text/css" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "embedded-font.css";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="space-y-4">
      <Panel>
        <PanelTitle>Source file</PanelTitle>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextInput name="family" label="CSS family name" value={family} onChange={setFamily} />
          <Sel name="mime" label="MIME type" value={mime} onChange={setMime} options={MIMES} />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <input
            ref={inputRef}
            data-testid="font-file"
            type="file"
            accept=".woff2,.woff,.ttf,.otf"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) void readFile(f);
            }}
          />
          <Btn onClick={() => inputRef.current?.click()} testid="pick-font">
            Choose font file
          </Btn>
          {name && <span className="font-mono text-xs text-muted-foreground">{name}</span>}
          <Btn
            kind="ghost"
            onClick={() => {
              ++selection.current;
              setData(undefined);
              setStatus("");
              setName("");
              if (inputRef.current) inputRef.current.value = "";
            }}
            disabled={!name}
          >
            Clear
          </Btn>
        </div>
        {status && <InputMessage>{status}</InputMessage>}
        {!name && <InputMessage>Choose a WOFF2, WOFF, TTF or OTF file to begin.</InputMessage>}
        {mismatch && <InputMessage>The selected MIME type and detected format differ. Use automatic detection or choose {data.mime}.</InputMessage>}
        {data && !family.trim() && <InputMessage>Enter a CSS family name to generate a declaration.</InputMessage>}
        <ResBox>
          <Res name="mime" label="Detected MIME" value={data?.mime ?? "—"} />
          <Res name="binary" label="Binary size" value={data ? `${data.bytes} bytes` : "—"} />
          <Res
            name="base64"
            label="Base64 size"
            value={data ? `${data.base64.length} characters (+${fmt((data.base64.length / data.bytes - 1) * 100, 1)}%)` : "—"}
          />
          <Res name="uri" label="Data URI length" value={data && !mismatch ? `${dataUri.length} characters` : "—"} />
        </ResBox>
      </Panel>

      <div className="space-y-4">
        {data && !mismatch && <CodeOut
          code={excerpt(dataUri)}
          copyText={dataUri}
          title="data: URI"
          testid="base64-uri"
          language="text"
        />}
        {css && <>
          <CodeOut code={excerpt(css)} copyText={css} title="Usage" testid="base64-css" />
          <Btn kind="ghost" onClick={download}>Download CSS</Btn>
        </>}
        <Panel>
          <PanelTitle>When inlining is worth it</PanelTitle>
          <ul className="space-y-1.5 text-xs leading-relaxed text-muted-foreground">
            <li>· One small, critical font (subset under ~15KB) — saves one request on the critical path.</li>
            <li>· A generated SVG/HTML artifact that must be self-contained and cannot fetch extra files.</li>
            <li>· A separate font file can be cached and reused independently of a stylesheet.</li>
          </ul>
        </Panel>
      </div>
    </div>
  );
}
