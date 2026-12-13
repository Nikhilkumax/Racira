"use client";

import { useRef, useState } from "react";
import { Bold, Italic, Code, Heading2, List, Quote, Link as LinkIcon, Image as ImageIcon } from "lucide-react";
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
import type { MediaItem } from "@/types/finance/db";

/**
 * Lightweight markdown editor with a formatting toolbar.
 * Renders to a textarea — content is stored as markdown.
 * The "Insert image" button opens a dialog with Library + Upload options.
 */
export function RichTextEditor({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLTextAreaElement>(null);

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
      const items = await listMedia();
      setLibraryItems(items);
    } catch {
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

  return (
    <div className="rounded-lg border border-border/60 bg-background">
      {/* Toolbar */}
      <div className="flex flex-wrap gap-1 border-b border-border/60 p-2">
        <Button type="button" size="sm" variant="ghost" onClick={() => prefix("## ")}>
          <Heading2 className="h-4 w-4" />
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => wrap("**")}>
          <Bold className="h-4 w-4" />
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => wrap("*")}>
          <Italic className="h-4 w-4" />
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => wrap("`")}>
          <Code className="h-4 w-4" />
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => prefix("- ")}>
          <List className="h-4 w-4" />
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => prefix("> ")}>
          <Quote className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => wrap("[", "](https://)") }
        >
          <LinkIcon className="h-4 w-4" />
        </Button>
        {/* Insert image */}
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={openImageDialog}
          aria-label="Insert image"
          title="Insert image"
        >
          <ImageIcon className="h-4 w-4" />
        </Button>
        <span className="ml-auto self-center px-2 text-xs text-muted-foreground">
          Markdown
        </span>
      </div>

      {/* Editor */}
      <textarea
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={18}
        className="w-full resize-y rounded-b-lg bg-transparent p-4 font-mono text-sm leading-relaxed outline-none"
        placeholder="Write your post in markdown…"
      />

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
