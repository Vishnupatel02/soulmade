"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import {
  addColourVariantAction,
  addProductImageAction,
  assignImageToOptionValueAction,
  deleteOptionValueAction,
  deleteProductImageAction,
  renameOptionValueAction,
  reorderProductImageAction,
} from "@/modules/admin/actions";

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

/**
 * Simplified "Product Varieties" manager reusing existing product_options
 * ("Colour"), product_option_values, and product_images.option_value_id.
 * Each variety has only two fields: Variety Name + Variety Image Upload.
 * All varieties share the parent product's price and stock quantity.
 */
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

  const colourOption =
    options.find((opt) => /colou?r|variet/i.test(opt.name.trim())) ?? null;
  const varieties = colourOption?.values ?? [];
  const generalImages = images.filter((img) => img.optionValueId === null);

  // Add another variety (Name + Image in one step)
  const [newName, setNewName] = useState("");
  const [newFile, setNewFile] = useState<File | null>(null);
  const [newPreview, setNewPreview] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  // Inline edit / busy states per variety
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  // General image upload
  const [uploadingGeneral, setUploadingGeneral] = useState(false);

  async function uploadSingleImage(file: File): Promise<string | null> {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: form });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      imageRef?: string;
      error?: string;
    };
    if (!res.ok || !data.imageRef) {
      throw new Error(data.error ?? "Image upload failed.");
    }
    return data.imageRef;
  }

  function handleSelectNewFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.currentTarget.files?.[0] ?? null;
    e.currentTarget.value = "";
    if (newPreview) URL.revokeObjectURL(newPreview);
    if (!file) {
      setNewFile(null);
      setNewPreview(null);
      return;
    }
    setNewFile(file);
    setNewPreview(URL.createObjectURL(file));
  }

  async function handleAddVariety(e: React.FormEvent) {
    e.preventDefault();
    const label = newName.trim();
    if (!label) {
      setError("Please enter a variety name.");
      return;
    }
    setAdding(true);
    setError(null);
    setStatus(null);
    try {
      const added = await addColourVariantAction({ productId, colourLabel: label });
      if (!added.ok) {
        setError(added.error);
        return;
      }

      if (newFile) {
        setStatus(`Uploading image for ${label}...`);
        const imageRef = await uploadSingleImage(newFile);
        if (imageRef) {
          const imgRes = await addProductImageAction({
            productId,
            imageRef,
            altText: label,
            optionValueId: added.optionValueId,
          });
          if (!imgRes.ok) {
            setError(imgRes.error ?? "Variety saved, but image failed to link.");
          }
        }
      }

      setNewName("");
      if (newPreview) URL.revokeObjectURL(newPreview);
      setNewFile(null);
      setNewPreview(null);
      setStatus(`Added variety "${label}".`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add variety.");
    } finally {
      setAdding(false);
    }
  }

  async function handleRenameVariety(optionValueId: string) {
    const label = editingName.trim();
    if (!label) {
      setError("Variety name cannot be empty.");
      return;
    }
    setBusyId(optionValueId);
    setError(null);
    try {
      const res = await renameOptionValueAction({
        optionValueId,
        productId,
        newLabel: label,
      });
      if (!res.ok) {
        setError(res.error ?? "Could not rename variety.");
        return;
      }
      setEditingId(null);
      setEditingName("");
      setStatus("Variety name updated.");
      router.refresh();
    } catch {
      setError("Could not rename variety. Please try again.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleReplaceVarietyImage(
    optionValueId: string,
    label: string,
    file: File,
    existingImageId?: string
  ) {
    setBusyId(optionValueId);
    setError(null);
    setStatus(`Uploading image for ${label}...`);
    try {
      const imageRef = await uploadSingleImage(file);
      if (!imageRef) return;

      const addRes = await addProductImageAction({
        productId,
        imageRef,
        altText: label,
        optionValueId,
      });
      if (!addRes.ok) {
        setError(addRes.error ?? "Could not save variety image.");
        return;
      }

      if (existingImageId) {
        await deleteProductImageAction(existingImageId, productId);
      }

      setStatus(`Updated image for "${label}".`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed.");
      setStatus(null);
    } finally {
      setBusyId(null);
    }
  }

  async function handleRemoveVariety(optionValueId: string, label: string) {
    if (!confirm(`Remove variety "${label}"?`)) return;
    setBusyId(optionValueId);
    setError(null);
    try {
      const res = await deleteOptionValueAction({ optionValueId, productId });
      if (!res.ok) {
        setError(res.error ?? "Could not remove variety.");
        return;
      }
      setStatus(`Removed variety "${label}".`);
      router.refresh();
    } catch {
      setError("Could not remove variety. Please try again.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleGeneralUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const files = Array.from(input.files ?? []);
    input.value = "";
    if (files.length === 0) return;

    setUploadingGeneral(true);
    setError(null);
    setStatus(`Uploading ${files.length} image(s)...`);
    try {
      for (const file of files) {
        const imageRef = await uploadSingleImage(file);
        if (imageRef) {
          await addProductImageAction({
            productId,
            imageRef,
            altText: file.name.replace(/\.[^.]+$/, ""),
            optionValueId: null,
          });
        }
      }
      setStatus(`Uploaded ${files.length} image(s).`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploadingGeneral(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Main simplified Product Varieties section */}
      <section className="space-y-5 border border-cotton-200 bg-cotton-100 p-6">
        <div className="space-y-1">
          <h2 className="type-h3 text-ink">Product Varieties</h2>
          <p className="text-[0.875rem] text-ink-soft">
            All varieties share the same price and total stock quantity set
            above. Each variety only needs a name and its image.
          </p>
        </div>

        {error && (
          <p
            role="alert"
            className="border border-madder/40 bg-cotton-50 p-3 text-[0.875rem] text-madder"
          >
            {error}
          </p>
        )}
        {status && (
          <p
            role="status"
            className="border border-indigo-vat/30 bg-cotton-50 p-3 text-[0.875rem] font-bold text-indigo-vat"
          >
            {status}
          </p>
        )}

        {/* Existing varieties list */}
        {varieties.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {varieties.map((v) => {
              const linkedImages = images.filter((img) => img.optionValueId === v.id);
              const primaryImg = linkedImages[0] ?? null;
              const isBusy = busyId === v.id;
              const isEditing = editingId === v.id;

              return (
                <div
                  key={v.id}
                  className="flex flex-col gap-3 border border-cotton-200 bg-cotton-50 p-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-[2px] border border-cotton-200 bg-cotton-100">
                      {primaryImg?.url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={primaryImg.url}
                          alt={v.label}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center p-1 text-center text-[0.7rem] text-ink-soft">
                          No image
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-2">
                      {isEditing ? (
                        <div className="flex flex-col gap-2">
                          <input
                            type="text"
                            aria-label="Edit variety name"
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            className="min-h-[38px] w-full rounded-[2px] border border-cotton-200 bg-cotton-100 px-2.5 text-[0.875rem] text-ink"
                          />
                          <div className="flex gap-2">
                            <Button
                              type="button"
                              variant="primary"
                              isLoading={isBusy}
                              onClick={() => handleRenameVariety(v.id)}
                            >
                              Save
                            </Button>
                            <Button
                              type="button"
                              variant="secondary"
                              onClick={() => {
                                setEditingId(null);
                                setEditingName("");
                              }}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <p className="truncate text-[1rem] font-bold text-ink">
                          {v.label}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-3 text-[0.8125rem]">
                        <label className="cursor-pointer font-bold text-indigo-vat underline underline-offset-4">
                          {primaryImg ? "Replace image" : "Upload image"}
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            disabled={isBusy}
                            onChange={(e) => {
                              const file = e.currentTarget.files?.[0];
                              e.currentTarget.value = "";
                              if (file) {
                                void handleReplaceVarietyImage(
                                  v.id,
                                  v.label,
                                  file,
                                  primaryImg?.id
                                );
                              }
                            }}
                            className="sr-only"
                          />
                        </label>
                        {!isEditing && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => {
                              setEditingId(v.id);
                              setEditingName(v.label);
                            }}
                            className="font-bold text-ink-soft underline underline-offset-4 hover:text-ink"
                          >
                            Edit name
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleRemoveVariety(v.id, v.label)}
                          className="font-bold text-madder underline underline-offset-4"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Add Another Variety form (only 2 fields: Variety Name + Variety Image) */}
        <form
          onSubmit={handleAddVariety}
          className="space-y-4 border border-dashed border-indigo-vat/40 bg-cotton-50 p-4"
        >
          <p className="text-[0.875rem] font-bold text-ink">
            Add Another Variety
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-end">
            <label className="flex flex-col gap-1 text-[0.875rem] font-bold text-ink">
              Variety Name
              <input
                type="text"
                placeholder="Yellow Flowers"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="min-h-[44px] rounded-[4px] border border-cotton-200 bg-cotton-100/60 px-3 text-[0.9375rem] font-normal text-ink"
              />
            </label>

            <div className="flex flex-col gap-1">
              <span className="text-[0.875rem] font-bold text-ink">
                Variety Image Upload
              </span>
              <div className="flex items-center gap-3">
                <label className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[4px] border border-indigo-vat bg-cotton-100 px-4 text-[0.875rem] font-bold text-indigo-vat hover:bg-cotton-200/50">
                  <span>{newFile ? "Change image" : "Choose image"}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleSelectNewFile}
                    className="sr-only"
                  />
                </label>
                {newPreview && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={newPreview}
                    alt="Selected variety preview"
                    className="h-11 w-11 rounded-[2px] border border-cotton-200 object-cover"
                  />
                )}
              </div>
            </div>
          </div>

          <Button type="submit" variant="primary" isLoading={adding}>
            Add Another Variety
          </Button>
        </form>
      </section>

      {/* General / unassigned product photos (preserves existing images safely) */}
      <section className="space-y-4 border border-cotton-200 bg-cotton-100 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="type-h3 text-ink">General product photos</h2>
            <p className="text-[0.8125rem] text-ink-soft">
              Shown when a product has no varieties or a variety has no image yet.
              JPG, PNG, or WebP (max 8 MB).
            </p>
          </div>
          <label className="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-[4px] border border-indigo-vat bg-cotton-50 px-4 text-[0.8125rem] font-bold text-indigo-vat hover:bg-cotton-200/40">
            <span>{uploadingGeneral ? "Uploading..." : "Upload general photo"}</span>
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              disabled={uploadingGeneral}
              onChange={handleGeneralUpload}
              className="sr-only"
            />
          </label>
        </div>

        {generalImages.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {generalImages.map((img, idx) => (
              <div
                key={img.id}
                className="flex flex-col space-y-2 border border-cotton-200 bg-cotton-50 p-2"
              >
                {img.url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={img.url}
                    alt={img.altText}
                    className="aspect-[4/5] w-full object-cover"
                  />
                )}
                {varieties.length > 0 && (
                  <select
                    aria-label={`Assign ${img.altText} to variety`}
                    value=""
                    onChange={async (e) => {
                      if (!e.target.value) return;
                      await assignImageToOptionValueAction({
                        imageId: img.id,
                        productId,
                        optionValueId: e.target.value,
                      });
                      router.refresh();
                    }}
                    className="min-h-[34px] w-full rounded-[2px] border border-cotton-200 bg-cotton-100 px-1.5 text-[0.75rem] text-ink"
                  >
                    <option value="">Assign to variety...</option>
                    {varieties.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                )}
                <div className="mt-auto flex items-center justify-between text-[0.75rem]">
                  {idx > 0 ? (
                    <button
                      type="button"
                      onClick={async () => {
                        await reorderProductImageAction({
                          imageId: img.id,
                          productId,
                          direction: "primary",
                        });
                        router.refresh();
                      }}
                      className="font-bold text-indigo-vat underline underline-offset-2"
                    >
                      Set primary
                    </button>
                  ) : (
                    <span className="font-bold text-ink-soft">Primary</span>
                  )}
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteProductImageAction(img.id, productId);
                      router.refresh();
                    }}
                    className="font-bold text-madder underline underline-offset-4"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
