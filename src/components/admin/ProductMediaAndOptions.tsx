"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/FormFields";
import {
  addProductImageAction,
  addProductOptionAction,
  deleteProductImageAction,
  deleteProductOptionAction,
} from "@/modules/admin/actions";

interface PendingPreview {
  name: string;
  previewUrl: string;
  status: "uploading" | "done" | "error";
  error?: string;
}

export function ProductMediaAndOptions({
  productId,
  images,
  options,
}: {
  productId: string;
  images: Array<{ id: string; url: string | null; altText: string }>;
  options: Array<{
    id: string;
    name: string;
    inputType: string;
    values: Array<{ id: string; label: string; priceDeltaPaise: number }>;
  }>;
}) {
  const router = useRouter();
  const [altText, setAltText] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [pendingPreviews, setPendingPreviews] = useState<PendingPreview[]>([]);

  const [optName, setOptName] = useState("");
  const [optValues, setOptValues] = useState("");
  const [optError, setOptError] = useState<string | null>(null);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const fileInput = e.currentTarget;
    const files = Array.from(fileInput.files ?? []);
    if (files.length === 0) return;

    setUploading(true);
    setUploadError(null);
    setUploadStatus(`Uploading ${files.length} image(s)...`);

    const previews: PendingPreview[] = files.map((file) => ({
      name: file.name,
      previewUrl: URL.createObjectURL(file),
      status: "uploading",
    }));
    setPendingPreviews(previews);

    let successCount = 0;

    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];
      setUploadStatus(`Uploading image ${i + 1} of ${files.length}: ${file.name}`);

      try {
        const form = new FormData();
        form.append("file", file);
        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: form,
        });
        const data = (await res.json()) as {
          ok?: boolean;
          imageRef?: string;
          error?: string;
        };

        if (!res.ok || !data.imageRef) {
          const msg = data.error ?? "Upload failed.";
          setUploadError(msg);
          setPendingPreviews((prev) =>
            prev.map((p, idx) =>
              idx === i ? { ...p, status: "error", error: msg } : p
            )
          );
          continue;
        }

        const addRes = await addProductImageAction({
          productId,
          imageRef: data.imageRef,
          altText: altText.trim() || file.name.replace(/\.[^.]+$/, ""),
        });

        if (!addRes.ok) {
          const msg = addRes.error ?? "Could not save image record.";
          setUploadError(msg);
          setPendingPreviews((prev) =>
            prev.map((p, idx) =>
              idx === i ? { ...p, status: "error", error: msg } : p
            )
          );
          continue;
        }

        successCount += 1;
        setPendingPreviews((prev) =>
          prev.map((p, idx) => (idx === i ? { ...p, status: "done" } : p))
        );
      } catch {
        setUploadError("Upload error. Please check file type and size.");
        setPendingPreviews((prev) =>
          prev.map((p, idx) =>
            idx === i
              ? { ...p, status: "error", error: "Upload error." }
              : p
          )
        );
      }
    }

    setUploading(false);
    fileInput.value = "";

    if (successCount > 0) {
      setAltText("");
      setUploadStatus(`Uploaded ${successCount} of ${files.length} image(s).`);
      router.refresh();
    } else {
      setUploadStatus(null);
    }

    // Revoke local object URLs after a short delay
    setTimeout(() => {
      previews.forEach((p) => URL.revokeObjectURL(p.previewUrl));
      setPendingPreviews([]);
    }, 2500);
  }

  async function handleAddOption(e: React.FormEvent) {
    e.preventDefault();
    setOptError(null);
    const res = await addProductOptionAction({
      productId,
      name: optName,
      inputType: "radio",
      valuesCsv: optValues,
    });
    if (!res.ok) {
      setOptError(res.error ?? "Could not add option.");
      return;
    }
    setOptName("");
    setOptValues("");
    router.refresh();
  }

  return (
    <div className="space-y-8">
      {/* Images */}
      <section className="space-y-4 border border-cotton-200 bg-cotton-100 p-6">
        <div className="space-y-1">
          <h2 className="type-h3 text-ink">Product photographs</h2>
          <p className="text-[0.875rem] text-ink-soft">
            Allowed formats: JPG, PNG, WebP (max 8 MB per image, no SVG).
          </p>
        </div>

        <TextField
          id="img-alt"
          label="Alt text description (optional, for accessibility)"
          placeholder="Peach crochet tulip bouquet wrapped in kraft paper"
          value={altText}
          onChange={(e) => setAltText(e.target.value)}
        />

        {/* Entire interactive upload zone is a keyboard-accessible label */}
        <label
          htmlFor="img-file"
          className={`flex min-h-[116px] w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-[4px] border-2 border-dashed border-indigo-vat/50 bg-cotton-50 px-6 py-6 text-center transition-colors hover:border-indigo-vat hover:bg-cotton-200/35 active:bg-cotton-200/60 focus-within:outline-2 focus-within:outline-marigold focus-within:outline-offset-2 ${
            uploading ? "cursor-wait opacity-70" : ""
          }`}
        >
          <input
            id="img-file"
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            disabled={uploading}
            onChange={handleFileUpload}
            className="sr-only"
          />
          <span className="inline-flex min-h-[40px] items-center justify-center rounded-[4px] bg-indigo-vat px-5 text-[0.875rem] font-bold text-cotton-50">
            {uploading ? "Uploading..." : "Choose product images"}
          </span>
          <span className="text-[0.8125rem] text-ink-soft">
            Click anywhere in this area or press Enter to browse files
          </span>
        </label>

        {uploadStatus && (
          <p role="status" className="text-[0.875rem] font-bold text-indigo-vat">
            {uploadStatus}
          </p>
        )}

        {uploadError && (
          <p role="alert" className="text-[0.875rem] text-madder">
            {uploadError}
          </p>
        )}

        {pendingPreviews.length > 0 && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {pendingPreviews.map((p, idx) => (
              <div
                key={`${p.name}-${idx}`}
                className="space-y-1.5 border border-dashed border-indigo-vat/40 bg-cotton-50 p-2"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.previewUrl}
                  alt={p.name}
                  className="aspect-[4/5] w-full object-cover"
                />
                <p className="truncate text-[0.75rem] font-bold text-ink">
                  {p.status === "uploading"
                    ? "Uploading..."
                    : p.status === "done"
                      ? "Uploaded"
                      : p.error ?? "Failed"}
                </p>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {images.map((img) => (
            <div
              key={img.id}
              className="space-y-2 border border-cotton-200 bg-cotton-50 p-2"
            >
              {img.url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={img.url}
                  alt={img.altText}
                  className="aspect-[4/5] w-full object-cover"
                />
              )}
              <p className="truncate text-[0.75rem] text-ink-soft">
                {img.altText}
              </p>
              <button
                type="button"
                onClick={async () => {
                  await deleteProductImageAction(img.id, productId);
                  router.refresh();
                }}
                className="text-[0.75rem] font-bold text-madder underline underline-offset-4"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Variant options */}
      <section className="space-y-4 border border-cotton-200 bg-cotton-100 p-6">
        <h2 className="type-h3 text-ink">Variants and customisation options</h2>
        <p className="text-[0.875rem] text-ink-soft">
          Add comma-separated choices. For priced choices use{" "}
          <code>Label (+150)</code> (adds INR 150). Example:{" "}
          <code>Small, Medium (+120), Large (+250)</code>.
        </p>

        {optError && (
          <p role="alert" className="text-[0.875rem] text-madder">
            {optError}
          </p>
        )}

        <form
          onSubmit={handleAddOption}
          className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-end"
        >
          <div className="sm:col-span-4">
            <TextField
              id="opt-name"
              label="Option name"
              placeholder="Colour or Size"
              value={optName}
              onChange={(e) => setOptName(e.target.value)}
            />
          </div>
          <div className="sm:col-span-6">
            <TextField
              id="opt-values"
              label="Choices (comma separated)"
              placeholder="Cream, Dusty rose, Marigold"
              value={optValues}
              onChange={(e) => setOptValues(e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" variant="secondary" className="w-full">
              Add
            </Button>
          </div>
        </form>

        {options.length > 0 && (
          <ul className="divide-y divide-cotton-200 border border-cotton-200 bg-cotton-50">
            {options.map((opt) => (
              <li
                key={opt.id}
                className="flex flex-wrap items-center justify-between gap-3 p-3 text-[0.875rem]"
              >
                <div>
                  <strong className="text-ink">{opt.name}:</strong>{" "}
                  <span className="text-ink-soft">
                    {opt.values
                      .map((v) =>
                        v.priceDeltaPaise > 0
                          ? `${v.label} (+INR ${v.priceDeltaPaise / 100})`
                          : v.label
                      )
                      .join(", ")}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteProductOptionAction(opt.id, productId);
                    router.refresh();
                  }}
                  className="text-[0.8125rem] font-bold text-madder underline underline-offset-4"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
