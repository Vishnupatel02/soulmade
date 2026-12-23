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

  const [optName, setOptName] = useState("");
  const [optValues, setOptValues] = useState("");
  const [optError, setOptError] = useState<string | null>(null);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError(null);

    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: form });
      const data = (await res.json()) as { ok?: boolean; imageRef?: string; error?: string };
      if (!res.ok || !data.imageRef) {
        setUploadError(data.error ?? "Upload failed.");
        setUploading(false);
        return;
      }
      const addRes = await addProductImageAction({
        productId,
        imageRef: data.imageRef,
        altText: altText || file.name.replace(/\.[^.]+$/, ""),
      });
      if (!addRes.ok) {
        setUploadError(addRes.error ?? "Could not save image record.");
      } else {
        setAltText("");
        router.refresh();
      }
    } catch {
      setUploadError("Upload error. Please check file type and size.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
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
        <h2 className="type-h3 text-ink">Product photographs</h2>
        <p className="text-[0.875rem] text-ink-soft">
          Allowed formats: JPG, PNG, WebP (max 8 MB, no SVG). Uses Supabase
          Storage when configured, Cloudinary as fallback, or local{" "}
          <code>public/uploads/</code> in development.
        </p>

        {uploadError && (
          <p role="alert" className="text-[0.875rem] text-madder">
            {uploadError}
          </p>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-end">
          <TextField
            id="img-alt"
            label="Alt text description (for accessibility)"
            placeholder="Peach crochet tulip bouquet wrapped in kraft paper"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
          />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="img-file" className="text-[0.8125rem] font-bold text-ink">
              Upload image
            </label>
            <input
              id="img-file"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={uploading}
              onChange={handleFileUpload}
              className="min-h-[44px] rounded-[2px] border border-cotton-200 bg-cotton-50 p-2 text-[0.875rem]"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {images.map((img) => (
            <div key={img.id} className="space-y-2 border border-cotton-200 bg-cotton-50 p-2">
              {img.url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={img.url}
                  alt={img.altText}
                  className="aspect-[4/5] w-full object-cover"
                />
              )}
              <p className="truncate text-[0.75rem] text-ink-soft">{img.altText}</p>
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

        <form onSubmit={handleAddOption} className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-end">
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
              <li key={opt.id} className="flex flex-wrap items-center justify-between gap-3 p-3 text-[0.875rem]">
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
