"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import {
  SelectField,
  TextArea,
  TextField,
} from "@/components/ui/FormFields";
import {
  archiveProductAction,
  createProductAction,
  deleteProductAction,
  updateProductAction,
} from "@/modules/admin/actions";

export interface AdminCategoryOption {
  id: string;
  name: string;
}

export interface EditableProduct {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  shortDescription: string | null;
  description: string | null;
  materials: string | null;
  tags: string | null;
  pricePaise: number;
  compareAtPricePaise: number | null;
  availability: "in_stock" | "made_to_order" | "sold_out";
  stockQuantity: number;
  leadTimeDays: number | null;
  maxPerOrder: number;
  isCustomisable: boolean;
  isFeatured: boolean;
  meeshoUrl: string | null;
  meeshoEnabled: boolean;
  meeshoStatus: "not_listed" | "listed" | "out_of_stock" | "paused";
  status: "draft" | "published";
}

export function AdminProductForm({
  categories,
  product,
}: {
  categories: AdminCategoryOption[];
  product?: EditableProduct;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedMsg(null);
    const formData = new FormData(e.currentTarget);

    if (product) {
      const res = await updateProductAction(product.id, formData);
      setSaving(false);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setSavedMsg("Product changes saved.");
      router.refresh();
    } else {
      const res = await createProductAction(formData);
      setSaving(false);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      router.push(`/admin/products/${res.id}`);
    }
  }

  async function handleArchive() {
    if (!product) return;
    if (!confirm(`Archive "${product.name}"? It will be hidden from the storefront.`)) {
      return;
    }
    await archiveProductAction(product.id);
    router.push("/admin/products");
  }

  async function handleDelete() {
    if (!product) return;
    if (
      !confirm(
        `Permanently delete "${product.name}"? Products attached to orders cannot be deleted.`
      )
    ) {
      return;
    }
    const res = await deleteProductAction(product.id);
    if (!res.ok) {
      setError(res.error ?? "Could not delete product.");
      return;
    }
    router.push("/admin/products");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 border border-cotton-200 bg-cotton-100 p-6"
    >
      {error && (
        <p role="alert" className="border border-madder/40 bg-cotton-50 p-3 text-[0.875rem] text-madder">
          {error}
        </p>
      )}
      {savedMsg && (
        <p role="status" className="border border-pistachio/40 bg-cotton-50 p-3 text-[0.875rem] text-pistachio font-bold">
          {savedMsg}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <TextField
          id="p-name"
          name="name"
          label="Product name"
          required
          defaultValue={product?.name ?? ""}
        />
        <TextField
          id="p-slug"
          name="slug"
          label="URL slug (optional, auto-generated)"
          defaultValue={product?.slug ?? ""}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <SelectField
          id="p-category"
          name="categoryId"
          label="Category"
          required
          defaultValue={product?.categoryId ?? categories[0]?.id ?? ""}
          options={categories.map((c) => ({ value: c.id, label: c.name }))}
        />
        <SelectField
          id="p-availability"
          name="availability"
          label="Availability"
          defaultValue={product?.availability ?? "made_to_order"}
          options={[
            { value: "in_stock", label: "In stock" },
            { value: "made_to_order", label: "Made to order" },
            { value: "sold_out", label: "Sold out" },
          ]}
        />
        <SelectField
          id="p-status"
          name="status"
          label="Visibility"
          defaultValue={product?.status ?? "draft"}
          options={[
            { value: "draft", label: "Draft (hidden)" },
            { value: "published", label: "Published (live)" },
          ]}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
        <TextField
          id="p-price"
          name="priceRupees"
          label="Price (INR)"
          type="number"
          step="0.01"
          min="0"
          required
          defaultValue={product ? (product.pricePaise / 100).toString() : ""}
        />
        <TextField
          id="p-compare"
          name="compareAtPriceRupees"
          label="Compare-at INR (optional)"
          type="number"
          step="0.01"
          min="0"
          defaultValue={
            product?.compareAtPricePaise
              ? (product.compareAtPricePaise / 100).toString()
              : ""
          }
        />
        <TextField
          id="p-stock"
          name="stockQuantity"
          label="Stock quantity"
          type="number"
          min="0"
          defaultValue={product?.stockQuantity ?? 0}
        />
        <TextField
          id="p-lead"
          name="leadTimeDays"
          label="Lead time (days)"
          type="number"
          min="0"
          defaultValue={product?.leadTimeDays ?? ""}
        />
      </div>

      <TextField
        id="p-short"
        name="shortDescription"
        label="Short summary"
        defaultValue={product?.shortDescription ?? ""}
      />
      <TextArea
        id="p-desc"
        name="description"
        label="Full description"
        rows={5}
        defaultValue={product?.description ?? ""}
      />
      <TextArea
        id="p-materials"
        name="materials"
        label="Materials and care instructions"
        rows={3}
        defaultValue={product?.materials ?? ""}
      />
      <TextField
        id="p-tags"
        name="tags"
        label="Search tags / keywords (comma separated)"
        placeholder="flower gift, crochet flowers, anniversary, handmade"
        helperText="Helps customers find this product when searching similar terms."
        defaultValue={product?.tags ?? ""}
      />

      <fieldset className="space-y-4 border border-cotton-200 bg-cotton-50 p-4">
        <legend className="px-1 text-[0.875rem] font-bold text-ink">
          Meesho purchase channel (independent from website stock)
        </legend>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <TextField
            id="p-meesho"
            name="meeshoUrl"
            label="Exact Meesho product listing URL (https:// only)"
            placeholder="https://www.meesho.com/..."
            helperText="Leave blank unless this product has a live verified Meesho listing."
            defaultValue={product?.meeshoUrl ?? ""}
          />
          <SelectField
            id="p-meesho-status"
            name="meeshoStatus"
            label="Meesho listing status"
            defaultValue={product?.meeshoStatus ?? "not_listed"}
            options={[
              { value: "not_listed", label: "Not listed" },
              { value: "listed", label: "Listed and available" },
              { value: "out_of_stock", label: "Out of stock on Meesho" },
              { value: "paused", label: "Paused" },
            ]}
          />
        </div>
        <label className="inline-flex items-center gap-2 text-[0.9375rem] font-bold text-ink">
          <input
            type="checkbox"
            name="meeshoEnabled"
            defaultChecked={product?.meeshoEnabled ?? false}
          />
          Enable &quot;Buy on Meesho&quot; option on this product
        </label>
        <p className="text-[0.8125rem] text-ink-soft">
          Customers only see the Buy on Meesho button when this toggle is on,
          status is &quot;Listed and available&quot;, and a valid https:// URL is
          saved. Website and Meesho inventory do not sync automatically.
        </p>
      </fieldset>

      <div className="flex flex-wrap gap-6 pt-1">
        <label className="inline-flex items-center gap-2 text-[0.9375rem] font-bold text-ink">
          <input
            type="checkbox"
            name="isFeatured"
            defaultChecked={product?.isFeatured ?? false}
          />
          Feature on homepage
        </label>
        <label className="inline-flex items-center gap-2 text-[0.9375rem] font-bold text-ink">
          <input
            type="checkbox"
            name="isCustomisable"
            defaultChecked={product?.isCustomisable ?? false}
          />
          Accepts customisation requests
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-cotton-200 pt-5">
        <Button type="submit" variant="primary" isLoading={saving}>
          {product ? "Save changes" : "Create product"}
        </Button>

        {product && (
          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="secondary" onClick={handleArchive}>
              Archive
            </Button>
            <Button
              type="button"
              variant="quiet"
              onClick={handleDelete}
              className="text-madder"
            >
              Delete permanently
            </Button>
          </div>
        )}
      </div>
    </form>
  );
}
