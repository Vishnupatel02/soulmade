"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { Price } from "@/components/ui/Price";
import { addToCartAction } from "@/modules/cart/server";

interface ProductOption {
  id: string;
  name: string;
  inputType: "select" | "radio";
  isRequired: boolean;
  values: Array<{
    id: string;
    label: string;
    priceDeltaPaise: number;
    isAvailable: boolean;
  }>;
}

export function AddToCartForm({
  productId,
  basePricePaise,
  availability,
  stockQuantity,
  maxPerOrder,
  options,
  selectedOverride,
  onSelectedChange,
  hiddenOptionIds = [],
}: {
  productId: string;
  basePricePaise: number;
  availability: "in_stock" | "made_to_order" | "sold_out";
  stockQuantity: number;
  maxPerOrder: number;
  options: ProductOption[];
  selectedOverride?: Record<string, string>;
  onSelectedChange?: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  hiddenOptionIds?: string[];
}) {
  const [quantity, setQuantity] = useState(1);
  const [internalSelected, setInternalSelected] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const opt of options) {
      const firstAvail = opt.values.find((v) => v.isAvailable);
      if (firstAvail) initial[opt.id] = firstAvail.id;
    }
    return initial;
  });
  const selected = selectedOverride ?? internalSelected;
  const setSelected = onSelectedChange ?? setInternalSelected;
  const visibleOptions = options.filter((opt) => !hiddenOptionIds.includes(opt.id));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState(false);

  const selectedSnapshots = options
    .map((opt) => {
      const val = opt.values.find((v) => v.id === selected[opt.id]);
      if (!val) return null;
      return {
        optionName: opt.name,
        valueLabel: val.label,
        priceDeltaPaise: val.priceDeltaPaise,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const totalDelta = selectedSnapshots.reduce(
    (sum, s) => sum + s.priceDeltaPaise,
    0
  );
  const effectiveUnitPaise = Math.max(0, basePricePaise + totalDelta);
  const effectiveMax =
    availability === "in_stock" && stockQuantity > 0
      ? Math.max(1, Math.min(maxPerOrder, stockQuantity))
      : Math.max(1, maxPerOrder);

  async function handleAdd() {
    setLoading(true);
    setError(null);
    setAdded(false);
    const res = await addToCartAction({
      productId,
      quantity,
      selectedOptions: selectedSnapshots,
    });
    setLoading(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setAdded(true);
  }

  return (
    <div className="space-y-5">
      <div className="text-[1.5rem] font-bold text-ink">
        <Price paise={effectiveUnitPaise} />
      </div>

      {visibleOptions.map((opt) => (
        <fieldset key={opt.id} className="space-y-2">
          <legend className="text-[0.8125rem] font-bold tracking-[0.01em] text-ink">
            {opt.name}
          </legend>
          <div className="flex flex-wrap gap-2">
            {opt.values.map((val) => {
              const checked = selected[opt.id] === val.id;
              return (
                <label
                  key={val.id}
                  className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[2px] border px-3 py-2 text-[0.875rem] ${
                    checked
                      ? "border-indigo-vat bg-cotton-100 font-bold text-ink"
                      : "border-cotton-200 bg-cotton-50 text-ink"
                  } ${!val.isAvailable ? "cursor-not-allowed opacity-45" : ""}`}
                >
                  <input
                    type="radio"
                    name={`opt-${opt.id}`}
                    value={val.id}
                    disabled={!val.isAvailable}
                    checked={checked}
                    onChange={() =>
                      setSelected((prev) => ({ ...prev, [opt.id]: val.id }))
                    }
                    className="accent-indigo-vat"
                  />
                  <span>{val.label}</span>
                  {val.priceDeltaPaise > 0 && (
                    <span className="tabular-nums text-[0.8125rem] text-ink-soft">
                      (+<Price paise={val.priceDeltaPaise} />)
                    </span>
                  )}
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}

      {availability !== "sold_out" && (
        <QuantityStepper
          value={quantity}
          min={1}
          max={effectiveMax}
          onChange={setQuantity}
        />
      )}

      {error && (
        <p
          role="alert"
          className="border border-madder/40 bg-cotton-100 p-3 text-[0.875rem] text-madder"
        >
          {error}
        </p>
      )}

      {added && (
        <div
          role="status"
          className="flex flex-wrap items-center gap-3 border border-pistachio/40 bg-cotton-100 p-3 text-[0.875rem] text-pistachio"
        >
          <span className="font-bold">Added to cart.</span>
          <Link href="/cart" className="font-bold text-indigo-vat underline underline-offset-4">
            View cart
          </Link>
        </div>
      )}

      <Button
        type="button"
        variant="primary"
        disabled={availability === "sold_out"}
        isLoading={loading}
        onClick={handleAdd}
        className="min-h-[48px] w-full text-[0.9375rem] sm:w-auto"
      >
        {availability === "sold_out" ? "Sold out" : "Add to cart"}
      </Button>
    </div>
  );
}
