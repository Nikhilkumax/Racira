"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Upload, Trash2, Copy, Link as LinkIcon } from "lucide-react";
import { toast } from "sonner";
import { AdminShell } from "@/domains/finance/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { uploadFinanceImage } from "@/domains/finance/admin/image-upload";
import { addMediaUrl, deleteMedia } from "@/domains/finance/data/media";
import type { MediaItem } from "@/types/finance/db";

interface UploadingFile {
  name: string;
}

export function MediaClient({ initialMedia }: { initialMedia: MediaItem[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  // Per-file uploading state
  const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([]);

  // URL add box
  const [url, setUrl] = useState("");
  const [urlError, setUrlError] = useState<string | null>(null);
  const [addingUrl, setAddingUrl] = useState(false);

  // Delete confirmation
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const fileRef = useRef<HTMLInputElement>(null);

  async function uploadFiles(files: FileList) {
    const fileArr = Array.from(files);
    for (const file of fileArr) {
      setUploadingFiles((prev) => [...prev, { name: file.name }]);
      try {
        await uploadFinanceImage(file, "");
        toast.success(`"${file.name}" uploaded.`);
      } catch (err) {
        toast.error(
          `"${file.name}": ${err instanceof Error ? err.message : "Upload failed."}`,
        );
      } finally {
        setUploadingFiles((prev) => prev.filter((f) => f.name !== file.name));
      }
    }
    router.refresh();
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files && e.target.files.length > 0) {
      uploadFiles(e.target.files);
    }
    e.target.value = "";
  }

  function addUrl() {
    setUrlError(null);
    const trimmed = url.trim();
    if (!trimmed) { setUrlError("Please enter a URL."); return; }
    if (!/^https:\/\/.+/i.test(trimmed)) {
      setUrlError("URL must start with https://");
      return;
    }
    setAddingUrl(true);
    startTransition(async () => {
      try {
        await addMediaUrl(trimmed);
        setUrl("");
        toast.success("URL added to library.");
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to add URL.");
      } finally {
        setAddingUrl(false);
      }
    });
  }

  function copyUrl(u: string) {
    navigator.clipboard.writeText(u).then(
      () => toast.success("URL copied."),
      () => toast.error("Copy failed."),
    );
  }

  function requestDelete(id: string) {
    setConfirmDeleteId(id);
  }

  function confirmDelete(id: string) {
    setConfirmDeleteId(null);
    startTransition(async () => {
      try {
        await deleteMedia(id);
        toast.success("Image deleted.");
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Delete failed.");
      }
    });
  }

  const isUploading = uploadingFiles.length > 0;

  return (
    <AdminShell>
      <h1 className="mb-2 font-display text-3xl font-semibold tracking-tight">
        Media library
      </h1>
      <p className="mb-6 text-sm text-muted-foreground">
        Upload images or register external URLs.
      </p>

      {/* Upload area */}
      <div className="mb-4">
        <Button
          size="lg"
          className="w-full gap-2"
          onClick={() => fileRef.current?.click()}
          disabled={isUploading}
          aria-label="Upload images from device"
        >
          <Upload className="h-4 w-4" />
          {isUploading
            ? `Uploading ${uploadingFiles.length} file${uploadingFiles.length > 1 ? "s" : ""}…`
            : "Upload image"}
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="hidden"
          onChange={handleFileChange}
          aria-label="Select images to upload"
        />

        {/* Per-file progress */}
        {uploadingFiles.length > 0 && (
          <ul className="mt-2 space-y-1">
            {uploadingFiles.map((f) => (
              <li key={f.name} className="text-xs text-muted-foreground">
                Uploading "{f.name}"…
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Add by URL */}
      <div className="mb-8 rounded-xl border border-border/60 bg-card p-4">
        <p className="mb-2 flex items-center gap-1.5 text-sm font-medium">
          <LinkIcon className="h-3.5 w-3.5" />
          Add by URL
        </p>
        <div className="flex gap-2">
          <Input
            value={url}
            onChange={(e) => { setUrl(e.target.value); setUrlError(null); }}
            placeholder="https://example.com/image.jpg"
            disabled={addingUrl || pending}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addUrl(); } }}
            aria-label="External image URL"
          />
          <Button onClick={addUrl} disabled={addingUrl || pending}>
            Add
          </Button>
        </div>
        {urlError && (
          <p className="mt-1.5 text-xs text-destructive">{urlError}</p>
        )}
      </div>

      {/* Grid */}
      {initialMedia.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          No images yet. Upload your first image above.
        </p>
      ) : (
        <div className={`grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-5 ${pending ? "opacity-60" : ""}`}>
          {initialMedia.map((m) => (
            <div
              key={m.id}
              className="group relative overflow-hidden rounded-xl border border-border/60 bg-card"
            >
              <img
                src={m.url}
                alt={m.alt}
                className="aspect-square w-full object-cover"
              />

              {/* Alt overlay on hover */}
              {m.alt && (
                <div className="absolute inset-x-0 bottom-0 translate-y-full bg-background/90 px-2 py-1 text-xs text-foreground transition-transform group-hover:translate-y-0">
                  {m.alt}
                </div>
              )}

              {/* Action buttons */}
              <div className="absolute right-1.5 top-1.5 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                <button
                  onClick={() => copyUrl(m.url)}
                  className="grid h-7 w-7 place-items-center rounded-md bg-background/90 text-muted-foreground hover:text-foreground"
                  aria-label="Copy URL"
                  title="Copy URL"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => requestDelete(m.id)}
                  className="grid h-7 w-7 place-items-center rounded-md bg-background/90 text-muted-foreground hover:text-destructive"
                  aria-label="Delete image"
                  title="Delete"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Confirm delete overlay */}
              {confirmDeleteId === m.id && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background/95 p-2">
                  <p className="text-center text-xs font-medium">Delete this image?</p>
                  <div className="flex gap-1.5">
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => confirmDelete(m.id)}
                      className="h-7 text-xs"
                    >
                      Delete
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setConfirmDeleteId(null)}
                      className="h-7 text-xs"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
