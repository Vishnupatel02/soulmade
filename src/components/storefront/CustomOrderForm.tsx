"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import {
  SelectField,
  TextArea,
  TextField,
} from "@/components/ui/FormFields";
import { submitCustomRequestAction } from "@/modules/custom-requests/server";
import { CONFIRMED_CATEGORIES } from "@/lib/site";

const ITEM_OPTIONS = CONFIRMED_CATEGORIES.map((c) => ({
  value: c.name,
  label: c.name,
}));

const MAX_PHOTOS = 5;
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

interface UploadedRefPhoto {
  id: string;
  name: string;
  previewUrl: string;
  imageRef: string | null;
  status: "uploading" | "done" | "error";
  error?: string;
}

export function CustomOrderForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [itemType, setItemType] = useState<string>(ITEM_OPTIONS[0]?.value ?? "Bouquets");
  const [description, setDescription] = useState("");
  const [budgetRange, setBudgetRange] = useState("");
  const [neededBy, setNeededBy] = useState("");
  const [website, setWebsite] = useState("");

  const [photos, setPhotos] = useState<UploadedRefPhoto[]>([]);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);

  const isUploadingAny = photos.some((p) => p.status === "uploading");

  async function handlePhotoSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const files = Array.from(input.files ?? []);
    input.value = "";
    if (files.length === 0) return;

    setUploadError(null);
    const remainingSlots = MAX_PHOTOS - photos.filter((p) => p.status !== "error").length;
    if (remainingSlots <= 0) {
      setUploadError(`You can upload up to ${MAX_PHOTOS} reference photos.`);
      return;
    }

    const toUpload = files.slice(0, remainingSlots);
    if (files.length > remainingSlots) {
      setUploadError(`Only ${remainingSlots} more photo(s) can be added (maximum ${MAX_PHOTOS}).`);
    }

    for (let i = 0; i < toUpload.length; i += 1) {
      const file = toUpload[i];
      if (!ALLOWED_TYPES.has(file.type)) {
        setUploadError(`"${file.name}" is unsupported. Use JPG, PNG, or WebP.`);
        continue;
      }
      if (file.size <= 0 || file.size > MAX_PHOTO_BYTES) {
        setUploadError(`"${file.name}" exceeds the 5 MB limit.`);
        continue;
      }

      const localId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const previewUrl = URL.createObjectURL(file);
      setPhotos((prev) => [
        ...prev,
        { id: localId, name: file.name, previewUrl, imageRef: null, status: "uploading" },
      ]);
      setUploadNotice(`Uploading ${file.name}...`);

      try {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/custom-order/upload", {
          method: "POST",
          body: fd,
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          imageRef?: string;
          error?: string;
        };

        if (!res.ok || !data.imageRef) {
          const msg = data.error ?? "Upload failed.";
          setPhotos((prev) =>
            prev.map((p) =>
              p.id === localId ? { ...p, status: "error", error: msg } : p
            )
          );
          setUploadError(msg);
          continue;
        }

        setPhotos((prev) =>
          prev.map((p) =>
            p.id === localId
              ? { ...p, status: "done", imageRef: data.imageRef ?? null }
              : p
          )
        );
        setUploadNotice("Reference photo uploaded.");
      } catch {
        setPhotos((prev) =>
          prev.map((p) =>
            p.id === localId
              ? { ...p, status: "error", error: "Network error during upload." }
              : p
          )
        );
        setUploadError("Could not upload photo. Please try again.");
      }
    }
  }

  function handleRemovePhoto(id: string) {
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
    setUploadNotice(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isUploadingAny) {
      setError("Please wait for your reference photos to finish uploading.");
      return;
    }
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const referenceImagePublicIds = photos
        .filter((p) => p.status === "done" && p.imageRef)
        .map((p) => p.imageRef as string);

      const res = await submitCustomRequestAction({
        name,
        phone,
        email: trimmedEmail,
        itemType,
        description,
        budgetRange,
        neededBy,
        referenceImagePublicIds,
        website,
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setReference(res.reference);
    } catch {
      setError("Could not submit your request right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (reference) {
    return (
      <div className="max-w-[60ch] space-y-3 border border-pistachio/40 bg-cotton-100 p-6">
        <p className="font-bold text-pistachio">Custom request submitted</p>
        <p className="text-ink">
          Your reference number is{" "}
          <strong className="tabular-nums">{reference}</strong>. The maker will
          review your request and contact you to confirm yarn colours, timeline,
          and price.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-[64ch] space-y-5 border border-cotton-200 bg-cotton-100 p-6"
    >
      {error && (
        <p
          role="alert"
          className="border border-madder/40 bg-cotton-50 p-3 text-[0.875rem] text-madder"
        >
          {error}
        </p>
      )}

      <div className="sr-only" aria-hidden="true">
        <label htmlFor="cr-website">Website</label>
        <input
          id="cr-website"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <TextField
        id="cr-name"
        label="Your name"
        required
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField
          id="cr-phone"
          label="Phone or WhatsApp number"
          type="tel"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <TextField
          id="cr-email"
          label="Email address"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <SelectField
        id="cr-item-type"
        label="Item type"
        options={ITEM_OPTIONS}
        value={itemType}
        onChange={(e) => setItemType(e.target.value)}
      />

      <TextArea
        id="cr-description"
        label="Describe what you would like made"
        required
        rows={5}
        placeholder="Preferred colours, approximate size, bouquet flower count, gift message, or occasion."
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      {/* Upload reference photos */}
      <div className="space-y-3 border border-cotton-200 bg-cotton-50 p-4">
        <div className="space-y-1">
          <p className="text-[0.875rem] font-bold text-ink">
            Upload reference photos
          </p>
          <p className="text-[0.8125rem] text-ink-soft">
            Optional. Select up to {MAX_PHOTOS} JPG, PNG, or WebP images (max 5
            MB each). Photos are kept private for the shop owner only.
          </p>
        </div>

        <label
          htmlFor="cr-reference-photos"
          className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[4px] border border-dashed border-indigo-vat bg-cotton-100/70 px-4 text-[0.875rem] font-bold text-indigo-vat hover:bg-cotton-200/50 focus-within:outline-2 focus-within:outline-marigold focus-within:outline-offset-2"
        >
          <span>{isUploadingAny ? "Uploading..." : "Choose reference photos"}</span>
          <input
            id="cr-reference-photos"
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            disabled={isUploadingAny}
            onChange={handlePhotoSelect}
            className="sr-only"
          />
        </label>

        {uploadNotice && (
          <p role="status" className="text-[0.8125rem] font-bold text-indigo-vat">
            {uploadNotice}
          </p>
        )}
        {uploadError && (
          <p role="alert" className="text-[0.8125rem] text-madder">
            {uploadError}
          </p>
        )}

        {photos.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {photos.map((photo) => (
              <div
                key={photo.id}
                className="space-y-1.5 border border-cotton-200 bg-cotton-100 p-2"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.previewUrl}
                  alt={photo.name}
                  className="aspect-square w-full object-cover"
                />
                <p className="truncate text-[0.75rem] text-ink-soft">
                  {photo.status === "uploading"
                    ? "Uploading..."
                    : photo.status === "done"
                      ? "Ready"
                      : photo.error ?? "Failed"}
                </p>
                <button
                  type="button"
                  onClick={() => handleRemovePhoto(photo.id)}
                  className="text-[0.75rem] font-bold text-madder underline underline-offset-4"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField
          id="cr-budget"
          label="Approximate budget (optional)"
          placeholder="For example: under INR 1500"
          value={budgetRange}
          onChange={(e) => setBudgetRange(e.target.value)}
        />
        <TextField
          id="cr-needed-by"
          label="Needed-by date (optional)"
          type="date"
          value={neededBy}
          onChange={(e) => setNeededBy(e.target.value)}
        />
      </div>

      <Button
        type="submit"
        variant="primary"
        isLoading={loading}
        disabled={isUploadingAny}
      >
        Submit custom request
      </Button>
    </form>
  );
}
