"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/FormFields";
import {
  addColourVariantAction,
  addProductImageAction,
  addProductOptionAction,
  assignImageToOptionValueAction,
  deleteOptionValueAction,
  deleteProductImageAction,
  deleteProductOptionAction,
  renameOptionValueAction,
  reorderProductImageAction,
} from "@/modules/admin/actions";

interface PendingPreview {
  name: string;
  previewUrl: string;
  status: "uploading" | "done" | "error";
  error?: string;
}

interface ProductImageRow {
  id: string;
  optionValueId: string | null;
  url: string | null;
  altText: string;
}

interface ProductOptionRow {
  id: string;
  name: string;
  inputType: string;
  values: Array<{ id: string; label: string; priceDeltaPaise: number }>;
}

export function ProductMediaAndOptions({
  productId,
  images,
  options,
}: {
  productId: string;
  images: ProductImageRow[];
  options: ProductOptionRow[];
}) {
  const router = useRouter();
  const [altText, setAltText] = useState("");
  const [uploadColourId, setUploadColourId] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [pendingPreviews, setPendingPreviews] = useState<PendingPreview[]>([]);

  const [newColourName, setNewColourName] = useState("");
  const [colourBusy, setColourBusy] = useState(false);
  const [colourError, setColourError] = useState<string | null>(null);
  const [editingValueId, setEditingValueId] = useState<string | null>(null);
  const [editingLabel, setEditingLabel] = useState("");

  const [imgBusyId, setImgBusyId] = useState<string | null>(null);
  const [optName, setOptName] = useState("");
  const [optValues, setOptValues] = useState("");
  const [optError, setOptError] = useState<string | null>(null);

  const colourOption =
    options.find((opt) => /colou?r/i.test(opt.name.trim())) ?? null;
  const colourValues = colourOption?.values ?? [];

  async function uploadFilesForTarget(
    files: File[],
    targetOptionValueId: string | null
  ) {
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
          optionValueId: targetOptionValueId,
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
            idx === i ? { ...p, status: "error", error: "Upload error." } : p
          )
        );
      }
    }

    setUploading(false);

    if (successCount > 0) {
      setAltText("");
      setUploadStatus(`Uploaded ${successCount} of ${files.length} image(s).`);
      router.refresh();
    } else {
      setUploadStatus(null);
    }

    setTimeout(() => {
      previews.forEach((p) => URL.revokeObjectURL(p.previewUrl));
      setPendingPreviews([]);
    }, 2500);
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const fileInput = e.currentTarget;
    const files = Array.from(fileInput.files ?? []);
    const target = uploadColourId.trim() || null;
    await uploadFilesForTarget(files, target);
    fileInput.value = "";
  }

  async function handleAddColour(e: React.FormEvent) {
    e.preventDefault();
    if (!newColourName.trim()) return;
    setColourBusy(true);
    setColourError(null);
    try {
      const res = await addColourVariantAction({
        productId,
        colourLabel: newColourName,
      });
      if (!res.ok) {
        setColourError(res.error);
        return;
      }
      setNewColourName("");
      setUploadColourId(res.optionValueId);
      router.refresh();
    } catch {
      setColourError("Could not add colour variant. Please try again.");
    } finally {
      setColourBusy(false);
    }
  }

  async function handleRenameColour(optionValueId: string) {
    if (!editingLabel.trim()) return;
    setColourBusy(true);
    setColourError(null);
    try {
      const res = await renameOptionValueAction({
        optionValueId,
        productId,
        newLabel: editingLabel,
      });
      if (!res.ok) {
        setColourError(res.error ?? "Could not rename colour.");
        return;
      }
      setEditingValueId(null);
      setEditingLabel("");
      router.refresh();
    } catch {
      setColourError("Could not rename colour. Please try again.");
    } finally {
      setColourBusy(false);
    }
  }

  async function handleDeleteColour(optionValueId: string, label: string) {
    if (!confirm(`Remove colour "${label}"? Any linked images stay in General gallery.`)) {
      return;
    }
    setColourBusy(true);
    setColourError(null);
    try {
      const res = await deleteOptionValueAction({ optionValueId, productId });
      if (!res.ok) {
        setColourError(res.error ?? "Could not remove colour.");
        return;
      }
      if (uploadColourId === optionValueId) setUploadColourId("");
      router.refresh();
    } catch {
      setColourError("Could not remove colour. Please try again.");
    } finally {
      setColourBusy(false);
    }
  }

  async function handleAssignImage(imageId: string, optionValueId: string) {
    setImgBusyId(imageId);
    try {
      await assignImageToOptionValueAction({
        imageId,
        productId,
        optionValueId: optionValueId || null,
      });
      router.refresh();
    } finally {
      setImgBusyId(null);
    }
  }

  async function handleReorderImage(
    imageId: string,
    direction: "primary" | "prev" | "next"
  ) {
    setImgBusyId(imageId);
    try {
      await reorderProductImageAction({ imageId, productId, direction });
      router.refresh();
    } finally {
      setImgBusyId(null);
    }
  }

  async function handleAddOption(e: React.FormEvent) {
    e.preventDefault();
    setOptError(null);
    try {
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
    } catch {
      setOptError("Could not add option. Please try again.");
    }
  }

  function renderImageCard(img: ProductImageRow, idx: number, total: number) {
    const busy = imgBusyId === img.id;
    return (
      <div
        key={img.id}
        className="flex flex-col space-y-2 border border-cotton-200 bg-cotton-50 p-2"
      >
        {img.url && (
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={img.url}
              alt={img.altText}
              className="aspect-[4/5] w-full object-cover"
            />
            {idx === 0 && (
              <span className="absolute left-1.5 top-1.5 rounded-[2px] bg-indigo-vat px-1.5 py-0.5 text-[0.6875rem] font-bold text-cotton-50">
                Primary
              </span>
            )}
          </div>
        )}
        <p className="truncate text-[0.75rem] text-ink-soft">{img.altText}</p>

        {colourValues.length > 0 && (
          <label className="block text-[0.7rem] font-bold text-ink-soft">
            Colour
            <select
              aria-label={`Assign colour for ${img.altText}`}
              disabled={busy}
              value={img.optionValueId ?? ""}
              onChange={(e) => handleAssignImage(img.id, e.target.value)}
              className="mt-0.5 min-h-[34px] w-full rounded-[2px] border border-cotton-200 bg-cotton-100 px-1.5 text-[0.75rem] font-normal text-ink"
            >
              <option value="">All / General</option>
              {colourValues.map((cv) => (
                <option key={cv.id} value={cv.id}>
                  {cv.label}
                </option>
              ))}
            </select>
          </label>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-1 text-[0.75rem]">
          {idx > 0 && (
            <button
              type="button"
              disabled={busy}
              onClick={() => handleReorderImage(img.id, "primary")}
              className="font-bold text-indigo-vat underline underline-offset-2"
            >
              Set primary
            </button>
          )}
          {idx > 0 && (
            <button
              type="button"
              disabled={busy}
              aria-label="Move image earlier"
              onClick={() => handleReorderImage(img.id, "prev")}
              className="rounded-[2px] border border-cotton-200 px-1.5 py-0.5 font-bold text-ink"
            >
              &lt;
            </button>
          )}
          {idx < total - 1 && (
            <button
              type="button"
              disabled={busy}
              aria-label="Move image later"
              onClick={() => handleReorderImage(img.id, "next")}
              className="rounded-[2px] border border-cotton-200 px-1.5 py-0.5 font-bold text-ink"
            >
              &gt;
            </button>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              setImgBusyId(img.id);
              try {
                await deleteProductImageAction(img.id, productId);
                router.refresh();
              } finally {
                setImgBusyId(null);
              }
            }}
            className="ml-auto font-bold text-madder underline underline-offset-4"
          >
            Remove
          </button>
        </div>
      </div>
    );
  }

  const generalImages = images.filter((img) => img.optionValueId === null);

  return (
    <div className="space-y-8">
      {/* Colour variants manager */}
      <section className="space-y-4 border border-cotton-200 bg-cotton-100 p-6">
        <div className="space-y-1">
          <h2 className="type-h3 text-ink">Colour variants</h2>
          <p className="text-[0.875rem] text-ink-soft">
            Add custom colour names (for example: Pale Lavender, Baby Pink).
            Upload or assign images to each colour so selecting a colour on the
            product page switches its gallery automatically.
          </p>
        </div>

        {colourError && (
          <p role="alert" className="text-[0.875rem] text-madder">
            {colourError}
          </p>
        )}

        <form
          onSubmit={handleAddColour}
          className="flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <TextField
              id="new-colour-name"
              label="New colour name"
              placeholder="Pale Lavender"
              value={newColourName}
              onChange={(e) => setNewColourName(e.target.value)}
            />
          </div>
          <Button
            type="submit"
            variant="primary"
            isLoading={colourBusy}
            className="sm:w-auto"
          >
            Add colour
          </Button>
        </form>

        {colourValues.length > 0 && (
          <div className="space-y-4 pt-2">
            {colourValues.map((cv) => {
              const colourImages = images.filter(
                (img) => img.optionValueId === cv.id
              );
              const isEditing = editingValueId === cv.id;

              return (
                <div
                  key={cv.id}
                  className="space-y-3 border border-cotton-200 bg-cotton-50 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {isEditing ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          aria-label="Edit colour name"
                          value={editingLabel}
                          onChange={(e) => setEditingLabel(e.target.value)}
                          className="min-h-[38px] rounded-[2px] border border-cotton-200 bg-cotton-100 px-3 text-[0.875rem] text-ink"
                        />
                        <Button
                          type="button"
                          variant="primary"
                          isLoading={colourBusy}
                          onClick={() => handleRenameColour(cv.id)}
                        >
                          Save
                        </Button>
                        <Button
                          type="button"
                          variant="secondary"
                          onClick={() => {
                            setEditingValueId(null);
                            setEditingLabel("");
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-[1rem] font-bold text-ink">
                          {cv.label}
                        </h3>
                        <span className="text-[0.8125rem] text-ink-soft">
                          ({colourImages.length} image
                          {colourImages.length === 1 ? "" : "s"})
                        </span>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-3 text-[0.8125rem]">
                      <label className="cursor-pointer font-bold text-indigo-vat underline underline-offset-4">
                        Upload photos for {cv.label}
                        <input
                          type="file"
                          multiple
                          accept="image/jpeg,image/png,image/webp"
                          disabled={uploading}
                          onChange={async (e) => {
                            const input = e.currentTarget;
                            await uploadFilesForTarget(
                              Array.from(input.files ?? []),
                              cv.id
                            );
                            input.value = "";
                          }}
                          className="sr-only"
                        />
                      </label>
                      {!isEditing && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingValueId(cv.id);
                            setEditingLabel(cv.label);
                          }}
                          className="font-bold text-ink-soft underline underline-offset-4 hover:text-ink"
                        >
                          Rename
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={colourBusy}
                        onClick={() => handleDeleteColour(cv.id, cv.label)}
                        className="font-bold text-madder underline underline-offset-4"
                      >
                        Remove colour
                      </button>
                    </div>
                  </div>

                  {colourImages.length > 0 ? (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {colourImages.map((img, idx) =>
                        renderImageCard(img, idx, colourImages.length)
                      )}
                    </div>
                  ) : (
                    <p className="text-[0.8125rem] text-ink-soft">
                      No photos linked to {cv.label} yet. Upload photos above or
                      assign an existing image below.
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* General product image uploader */}
      <section className="space-y-4 border border-cotton-200 bg-cotton-100 p-6">
        <div className="space-y-1">
          <h2 className="type-h3 text-ink">Product photographs</h2>
          <p className="text-[0.875rem] text-ink-soft">
            Allowed formats: JPG, PNG, WebP (max 8 MB per image, no SVG).
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField
            id="img-alt"
            label="Alt text description (optional, for accessibility)"
            placeholder="Pale lavender crochet daisy bouquet"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
          />

          {colourValues.length > 0 && (
            <label className="flex flex-col gap-1 text-[0.875rem] font-bold text-ink">
              Assign uploaded images to colour
              <select
                value={uploadColourId}
                onChange={(e) => setUploadColourId(e.target.value)}
                className="min-h-[44px] rounded-[4px] border border-cotton-200 bg-cotton-50 px-3 text-[0.9375rem] font-normal text-ink"
              >
                <option value="">All / General (no specific colour)</option>
                {colourValues.map((cv) => (
                  <option key={cv.id} value={cv.id}>
                    {cv.label}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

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

        {generalImages.length > 0 && (
          <div className="space-y-2">
            {colourValues.length > 0 && (
              <p className="text-[0.8125rem] font-bold text-ink-soft">
                General / unassigned images ({generalImages.length})
              </p>
            )}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {generalImages.map((img, idx) =>
                renderImageCard(img, idx, generalImages.length)
              )}
            </div>
          </div>
        )}
      </section>

      {/* Other customisation options (Size, Wrap, etc.) */}
      <section className="space-y-4 border border-cotton-200 bg-cotton-100 p-6">
        <h2 className="type-h3 text-ink">Other customisation options</h2>
        <p className="text-[0.875rem] text-ink-soft">
          Add comma-separated choices (for example: Size). For priced choices
          use <code>Label (+150)</code> (adds INR 150). Example:{" "}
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
              placeholder="Size or Wrapping"
              value={optName}
              onChange={(e) => setOptName(e.target.value)}
            />
          </div>
          <div className="sm:col-span-6">
            <TextField
              id="opt-values"
              label="Choices (comma separated)"
              placeholder="Small, Medium (+120), Large (+250)"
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
