"use client";

import { useMemo, useRef, useState } from "react";
import {
  Bold,
  Italic,
  Code,
  Heading2,
  List,
  Quote,
  Link as LinkIcon,
  Image as ImageIcon,
  Sparkles,
  Check,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { uploadFinanceImage } from "@/domains/finance/admin/image-upload";
import { listMedia } from "@/domains/finance/data/media";
import { htmlToMarkdown } from "@/domains/finance/content/html-to-markdown";
import { normalizeArticleMarkdown } from "@/domains/finance/content/normalize";
import { renderMarkdown } from "@/domains/finance/lib/markdown";
import type { MediaItem } from "@/types/finance/db";

function htmlTablesToMarkdown(source: string): string {
  // Odd-numbered parts are fenced code blocks, so leave them alone
  return source
    .split(/(```[\s\S]*?```)/)
    .map((part, i) =>
      i % 2 ? part : part.replace(/<table\b[\s\S]*?<\/table>/gi, convertTable)
    )
    .join("");
}

function convertTable(html: string): string {
  const table = new DOMParser()
    .parseFromString(html, "text/html")
    .querySelector("table");
  if (!table || table.rows.length === 0) return html;

  const cells = Array.from(table.rows, (row) => Array.from(row.cells));
  // Markdown has no merged cells, so keep those tables as they are
  if (cells.flat().some((c) => c.colSpan > 1 || c.rowSpan > 1)) return html;

  const rows = cells.map((row) =>
    row.map((cell) => {
      const paragraphs = cell.querySelectorAll("p");
      const texts = paragraphs.length
        ? Array.from(paragraphs, (p) => p.textContent ?? "")
        : [cell.textContent ?? ""];
      return texts.join(" ").replace(/\s+/g, " ").trim().replace(/\|/g, "\\|");
    })
  );

  const width = Math.max(...rows.map((r) => r.length));
  const line = (r: string[]) =>
    `| ${Array.from({ length: width }, (_, i) => r[i] ?? "").join(" | ")} |`;
  const [head, ...body] = rows;

  return ["", line(head), line(Array(width).fill("---")), ...body.map(line), ""].join("\n");
}

/**
 * Lightweight markdown editor with a formatting toolbar, paste conversion,
 * clean-up tool, and live Preview tab using the public article renderer.
 * Renders to a textarea — content is stored as markdown.
 */
export function RichTextEditor({
  value,
  onChange,
  title,
  excerpt,
}: {
  value: string;
  onChange: (v: string) => void;
  title?: string;
  excerpt?: string;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);

  const [tab, setTab] = useState<"write" | "preview">("write");
  const [pasteNotice, setPasteNotice] = useState<string | null>(null);
  const [cleanupState, setCleanupState] = useState<{
    previousValue: string;
    changes: string[];
  } | null>(null);
  const [nothingToFix, setNothingToFix] = useState(false);

  const previewHtml = useMemo(() => {
    if (tab !== "preview") return "";
    return renderMarkdown(value);
  }, [tab, value]);

  // Image dialog state
  const [imgDialogOpen, setImgDialogOpen] = useState(false);
  const [libraryItems, setLibraryItems] = useState<MediaItem[]>([]);
  const [libraryLoading, setLibraryLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const imgFileRef = useRef<HTMLInputElement>(null);

  // Store cursor position when dialog opens so we can insert at the right place
  const cursorRef = useRef<{ start: number; end: number } | null>(null);

  const wrap = (before: string, after = before) => {
    const el = ref.current;
    if (!el) return;
    const [s, e] = [el.selectionStart, el.selectionEnd];
    const sel = value.slice(s, e) || "text";
    const next = value.slice(0, s) + before + sel + after + value.slice(e);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(s + before.length, s + before.length + sel.length);
    });
  };

  const prefix = (p: string) => {
    const el = ref.current;
    if (!el) return;
    const s = el.selectionStart;
    const lineStart = value.lastIndexOf("\n", s - 1) + 1;
    onChange(value.slice(0, lineStart) + p + value.slice(lineStart));
  };

  function insertImageMarkdown(url: string, altText: string) {
    const el = ref.current;
    const markdown = `![${altText || "image"}](${url})`;
    if (!el) {
      onChange(value + "\n" + markdown);
      return;
    }
    const pos = cursorRef.current ?? { start: value.length, end: value.length };
    const next =
      value.slice(0, pos.start) +
      (pos.start > 0 && value[pos.start - 1] !== "\n" ? "\n" : "") +
      markdown +
      value.slice(pos.end);
    onChange(next);
  }

  async function openImageDialog() {
    // Save cursor before dialog steals focus
    if (ref.current) {
      cursorRef.current = {
        start: ref.current.selectionStart,
        end: ref.current.selectionEnd,
      };
    }
    setImgDialogOpen(true);
    setUploadError(null);
    setLibraryLoading(true);
    try {
      const res = await listMedia();
      if (res.error) {
        toast.error(res.error);
        setLibraryItems([]);
      } else {
        setLibraryItems(res.data);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load media items.");
      setLibraryItems([]);
    } finally {
      setLibraryLoading(false);
    }
  }

  function selectFromLibrary(item: MediaItem) {
    insertImageMarkdown(item.url, item.alt);
    setImgDialogOpen(false);
  }

  async function handleUploadFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    setUploadError(null);
    setUploading(true);
    try {
      const result = await uploadFinanceImage(file, "");
      insertImageMarkdown(result.url, "");
      setImgDialogOpen(false);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  function insertTextPreservingUndo(text: string) {
    const el = ref.current;
    if (!el) {
      onChange(text);
      return;
    }
    el.focus();
    const start = el.selectionStart;
    const end = el.selectionEnd;

    let insertedViaExec = false;
    try {
      if (typeof document.execCommand === "function") {
        insertedViaExec = document.execCommand("insertText", false, text);
      }
    } catch {
      insertedViaExec = false;
    }

    if (!insertedViaExec) {
      el.setRangeText(text, start, end, "end");
      onChange(el.value);
    }
  }

  function handlePaste(e: React.ClipboardEvent<HTMLTextAreaElement>) {
    try {
      const html = e.clipboardData.getData("text/html");
      const plain = e.clipboardData.getData("text/plain");

      let converted: string | null = null;
      if (html && html.trim()) {
        const md = htmlToMarkdown(html);
        const norm = normalizeArticleMarkdown(md, { title, excerpt });
        converted = norm.text.trimEnd();
      } else if (plain && plain.length > 300 && !/\n\s*\n/.test(plain)) {
        const norm = normalizeArticleMarkdown(plain, { title, excerpt });
        converted = norm.text.trimEnd();
      }

      if (converted !== null) {
        e.preventDefault();
        insertTextPreservingUndo(converted);
        setPasteNotice("Formatting converted. Ctrl+Z to undo");
      }
    } catch {
      // Fall back to default browser paste if conversion fails
    }
  }

  function handleCleanUp() {
    setNothingToFix(false);
    setPasteNotice(null);
    const withTablesConverted = htmlTablesToMarkdown(value);
    const tablesConverted = withTablesConverted !== value;
    const result = normalizeArticleMarkdown(withTablesConverted, { title, excerpt });
    const changes = tablesConverted
      ? ["Converted HTML table(s) to Markdown", ...result.changes]
      : result.changes;
    if (changes.length === 0) {
      setCleanupState(null);
      setNothingToFix(true);
      return;
    }
    setCleanupState({ previousValue: value, changes });
    onChange(result.text);
  }

  function handleKeepCleanup() {
    setCleanupState(null);
  }

  function handleUndoCleanup() {
    if (!cleanupState) return;
    onChange(cleanupState.previousValue);
    setCleanupState(null);
  }

  return (
    <div className="rounded-lg border border-border/60 bg-background">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-border/60 p-2">
        <div role="tablist" aria-label="Editor view" className="mr-2 flex items-center rounded-md border border-border/60 bg-muted/40 p-0.5">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "write"}
            onClick={() => setTab("write")}
            className={
              "rounded px-2.5 py-1 text-xs font-medium transition-colors " +
              (tab === "write"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground")
            }
          >
            Write
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "preview"}
            onClick={() => setTab("preview")}
            className={
              "rounded px-2.5 py-1 text-xs font-medium transition-colors " +
              (tab === "preview"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground")
            }
          >
            Preview
          </button>
        </div>

        <Button type="button" size="sm" variant="ghost" onClick={() => prefix("## ")} disabled={tab !== "write"} aria-label="Heading 2" title="Heading 2">
          <Heading2 className="h-4 w-4" />
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => wrap("**")} disabled={tab !== "write"} aria-label="Bold" title="Bold">
          <Bold className="h-4 w-4" />
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => wrap("*")} disabled={tab !== "write"} aria-label="Italic" title="Italic">
          <Italic className="h-4 w-4" />
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => wrap("`")} disabled={tab !== "write"} aria-label="Inline code" title="Inline code">
          <Code className="h-4 w-4" />
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => prefix("- ")} disabled={tab !== "write"} aria-label="Bullet list" title="Bullet list">
          <List className="h-4 w-4" />
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => prefix("> ")} disabled={tab !== "write"} aria-label="Blockquote" title="Blockquote">
          <Quote className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => wrap("[", "](https://)") }
          disabled={tab !== "write"}
          aria-label="Insert link"
          title="Insert link"
        >
          <LinkIcon className="h-4 w-4" />
        </Button>
        {/* Insert image */}
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={openImageDialog}
          disabled={tab !== "write"}
          aria-label="Insert image"
          title="Insert image"
        >
          <ImageIcon className="h-4 w-4" />
        </Button>

        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={handleCleanUp}
          className="ml-1 gap-1.5 text-xs"
          title="Clean up formatting"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Clean up
        </Button>

        <span className="ml-auto self-center px-2 text-xs text-muted-foreground">
          Markdown
        </span>
      </div>

      {/* Paste conversion or Clean up feedback */}
      {pasteNotice && (
        <div className="flex items-center justify-between border-b border-border/60 bg-muted/40 px-3 py-1.5 text-xs text-muted-foreground">
          <span>{pasteNotice}</span>
          <button
            type="button"
            onClick={() => setPasteNotice(null)}
            className="text-foreground underline hover:no-underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {nothingToFix && (
        <div className="flex items-center justify-between border-b border-border/60 bg-muted/40 px-3 py-1.5 text-xs text-muted-foreground">
          <span>Nothing to fix — formatting already looks clean.</span>
          <button
            type="button"
            onClick={() => setNothingToFix(false)}
            className="text-foreground underline hover:no-underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {cleanupState && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-emerald-500/10 px-3 py-2 text-xs">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-foreground">
            <span className="font-semibold">Cleaned up:</span>
            <span>{cleanupState.changes.join(" · ")}</span>
          </div>
          <div className="flex items-center gap-2">
            <Button type="button" size="sm" variant="outline" className="h-7 gap-1 px-2 text-xs" onClick={handleUndoCleanup}>
              <RotateCcw className="h-3 w-3" /> Undo
            </Button>
            <Button type="button" size="sm" className="h-7 gap-1 px-2 text-xs" onClick={handleKeepCleanup}>
              <Check className="h-3 w-3" /> Keep
            </Button>
          </div>
        </div>
      )}

      {/* Editor / Preview */}
      {tab === "write" ? (
        <textarea
          ref={ref}
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            if (pasteNotice) setPasteNotice(null);
            if (nothingToFix) setNothingToFix(false);
          }}
          onPaste={handlePaste}
          rows={18}
          className="w-full resize-y rounded-b-lg bg-transparent p-4 font-mono text-sm leading-relaxed outline-none"
          placeholder="Write your post in markdown…"
        />
      ) : (
        <div className="min-h-[420px] p-4 sm:p-6">
          {value.trim() ? (
            <div
              className="article-prose"
              dangerouslySetInnerHTML={{ __html: previewHtml }}
            />
          ) : (
            <p className="text-sm text-muted-foreground">Nothing to preview yet.</p>
          )}
        </div>
      )}

      {/* Insert image dialog */}
      <Dialog open={imgDialogOpen} onOpenChange={setImgDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Insert image</DialogTitle>
          </DialogHeader>

          {/* Upload option */}
          <div className="mb-4">
            <Button
              type="button"
              className="w-full gap-2"
              onClick={() => imgFileRef.current?.click()}
              disabled={uploading}
            >
              {uploading ? "Uploading…" : "Upload from device"}
            </Button>
            <input
              ref={imgFileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleUploadFile}
              aria-label="Upload image from device"
            />
            {uploadError && (
              <p className="mt-1.5 text-xs text-destructive">{uploadError}</p>
            )}
          </div>

          {/* Library grid */}
          {libraryLoading ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Loading library…
            </p>
          ) : libraryItems.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No images yet. Upload one first.
            </p>
          ) : (
            <>
              <p className="mb-2 text-xs text-muted-foreground">
                Or choose from your library:
              </p>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                {libraryItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectFromLibrary(item)}
                    className="group overflow-hidden rounded-lg border border-border/60 bg-muted/20 focus:outline-none focus:ring-2 focus:ring-primary"
                    aria-label={`Insert image: ${item.alt || item.url}`}
                  >
                    <img
                      src={item.url}
                      alt={item.alt}
                      className="aspect-square w-full object-cover transition-transform group-hover:scale-105"
                    />
                    {item.alt && (
                      <p className="truncate px-1.5 py-1 text-xs text-muted-foreground">
                        {item.alt}
                      </p>
                    )}
                  </button>
                ))}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
