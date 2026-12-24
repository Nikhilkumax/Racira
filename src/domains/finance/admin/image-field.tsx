"use client";

/**
 * ImageField – reusable image picker for cover images and author avatars.
 * Uses Finance green theme tokens. No purple.
 * Props:
 *   label        – shown as "Add <label lowercase>" in empty state
 *   value        – current URL or null
 *   onChange     – called with new URL string or null
 *   alt          – current alt text (optional)
 *   onAltChange  – called with new alt text (optional)
 *   helperText   – shown below the empty-state title (optional)
 */

import { useEffect, useRef, useState } from "react";
import { Image as ImageIcon, Upload, Link as LinkIcon, X, RefreshCw } from "lucide-react";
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
import type { MediaItem } from "@/types/finance/db";

interface ImageFieldProps {
  label: string;
  value: string | null;
  onChange: (url: string | null) => void;
  alt?: string;
  onAltChange?: (alt: string) => void;
  helperText?: string;
}

export function ImageField({
  label,
  value,
  onChange,
  alt,
  onAltChange,
  helperText,
}: ImageFieldProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // URL input state
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlDraft, setUrlDraft] = useState("");
  const [urlError, setUrlError] = useState<string | null>(null);

  // Library dialog state
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [libraryItems, setLibraryItems] = useState<MediaItem[]>([]);
  const [libraryLoading, setLibraryLoading] = useState(false);

  async function handleFile(file: File) {
    setUploadError(null);
    setUploading(true);
    try {
      const result = await uploadFinanceImage(file, alt ?? "");
      onChange(result.url);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  function handleFileInput(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = "";
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }

  function handleDragOver(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
  }

  function applyUrl() {
    const trimmed = urlDraft.trim();
    if (!trimmed) {
      setUrlError("Please enter a URL.");
      return;
    }
    if (!/^https:\/\/.+/i.test(trimmed)) {
      setUrlError("URL must start with https://");
      return;
    }
    try {
      new URL(trimmed);
    } catch {
      setUrlError("That doesn't look like a valid URL.");
      return;
    }
    setUrlError(null);
    setShowUrlInput(false);
    setUrlDraft("");
    onChange(trimmed);
  }

  async function openLibrary() {
    setLibraryOpen(true);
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
    onChange(item.url);
    if (onAltChange && item.alt) onAltChange(item.alt);
    setLibraryOpen(false);
  }

  if (value) {
    return (
      <div className="space-y-2">
        <div className="relative overflow-hidden rounded-xl border border-border/60 bg-muted/20">
          <img
            src={value}
            alt={alt ?? label}
            className="w-full object-cover"
            style={{ maxHeight: 180 }}
          />
          <div className="absolute right-2 top-2 flex gap-2">
            <button
              type="button"
              aria-label={`Replace ${label}`}
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="flex items-center gap-1 rounded-md bg-background/90 px-2 py-1 text-xs font-medium text-foreground shadow hover:bg-background"
            >
              <RefreshCw className="h-3 w-3" />
              {uploading ? "Uploading…" : "Replace"}
            </button>
            <button
              type="button"
              aria-label={`Remove ${label}`}
              onClick={() => onChange(null)}
              className="flex items-center gap-1 rounded-md bg-background/90 px-2 py-1 text-xs font-medium text-destructive shadow hover:bg-background"
            >
              <X className="h-3 w-3" />
              Remove
            </button>
          </div>
        </div>

        {onAltChange !== undefined && (
          <div>
            <label className="mb-1 block text-xs text-muted-foreground">
              Alt text (describe the image)
            </label>
            <Input
              value={alt ?? ""}
              onChange={(e) => onAltChange(e.target.value.slice(0, 200))}
              placeholder="Describe the image for screen readers…"
              className="text-sm"
              maxLength={200}
            />
          </div>
        )}

        {uploadError && (
          <p className="text-xs text-destructive">{uploadError}</p>
        )}

        {/* Hidden file input for Replace */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={handleFileInput}
          aria-label={`Replace ${label} from device`}
        />
      </div>
    );
  }

  // Empty state
  return (
    <div className="space-y-2">
      <div
        ref={dropRef}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        className="flex flex-col items-center gap-3 rounded-xl border-2 border-dashed border-border/60 bg-muted/10 p-6 text-center transition-colors hover:border-primary/40"
      >
        <div className="grid h-12 w-12 place-items-center rounded-full bg-primary/10">
          <ImageIcon className="h-6 w-6 text-primary" aria-hidden />
        </div>

        <div>
          <p className="text-sm font-semibold text-foreground">
            Add {label.toLowerCase()}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {helperText ?? "Upload from your computer or choose from library"}
          </p>
        </div>

        {uploading ? (
          <p className="text-xs text-muted-foreground">Uploading…</p>
        ) : (
          <div className="flex flex-wrap justify-center gap-2">
            <Button
              type="button"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              aria-label={`Upload ${label} image from device`}
              className="gap-1.5"
            >
              <Upload className="h-3.5 w-3.5" />
              Upload image
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={openLibrary}
              aria-label="Choose from media library"
              className="gap-1.5"
            >
              <ImageIcon className="h-3.5 w-3.5" />
              Library
            </Button>
          </div>
        )}

        <button
          type="button"
          onClick={() => { setShowUrlInput((v) => !v); setUrlError(null); }}
          className="flex items-center gap-1 text-xs text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
          aria-label="Enter image URL"
        >
          <LinkIcon className="h-3 w-3" />
          URL
        </button>

        {showUrlInput && (
          <div className="w-full space-y-1.5">
            <div className="flex gap-2">
              <Input
                value={urlDraft}
                onChange={(e) => { setUrlDraft(e.target.value); setUrlError(null); }}
                placeholder="https://example.com/image.jpg"
                className="text-sm"
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); applyUrl(); } }}
                aria-label="Image URL"
              />
              <Button type="button" size="sm" onClick={applyUrl}>
                Apply
              </Button>
            </div>
            {urlError && (
              <p className="text-xs text-destructive">{urlError}</p>
            )}
          </div>
        )}
      </div>

      {uploadError && (
        <p className="text-xs text-destructive">{uploadError}</p>
      )}

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        className="hidden"
        onChange={handleFileInput}
        aria-label={`Upload ${label} from device`}
      />

      {/* Library dialog */}
      <Dialog open={libraryOpen} onOpenChange={setLibraryOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Media library</DialogTitle>
          </DialogHeader>
          {libraryLoading ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Loading…</p>
          ) : libraryItems.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No images yet. Upload one first.
            </p>
          ) : (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {libraryItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectFromLibrary(item)}
                  className="group overflow-hidden rounded-lg border border-border/60 bg-muted/20 focus:outline-none focus:ring-2 focus:ring-primary"
                  aria-label={`Select image: ${item.alt || item.url}`}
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
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

