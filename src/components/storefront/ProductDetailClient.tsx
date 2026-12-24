"use client";

import { useMemo, useState } from "react";
import type { PublicProductDetail } from "@/modules/catalog/queries";
import { canShowBuyOnMeesho } from "@/lib/validation";
import { StockBadge } from "@/components/ui/StockBadge";
import { StitchDivider } from "@/components/ui/StitchDivider";
import { ProductGallery } from "@/components/storefront/ProductGallery";
import { AddToCartForm } from "@/components/storefront/AddToCartForm";
import { AskSellerModal } from "@/components/storefront/AskSellerModal";

export function ProductDetailClient({
  product,
  whatsappNumber,
  defaultLeadTimeDays,
}: {
  product: PublicProductDetail;
  whatsappNumber: string | null;
  defaultLeadTimeDays: number | null;
}) {
  // Detect any colour option cleanly (case-insensitive, reusable across all products)
  const colourOption = useMemo(
    () => product.options.find((opt) => /colou?r/i.test(opt.name.trim())) ?? null,
    [product.options]
  );

  const [selected, setSelected] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const opt of product.options) {
      const firstAvail = opt.values.find((v) => v.isAvailable);
      if (firstAvail) initial[opt.id] = firstAvail.id;
    }
    return initial;
  });

  const activeColourValueId = colourOption ? selected[colourOption.id] ?? null : null;
  const activeColourValue = colourOption
    ? colourOption.values.find((v) => v.id === activeColourValueId) ?? null
    : null;

  // Filter gallery images to the selected colour when colour-linked images exist.
  const displayedImages = useMemo(() => {
    if (!activeColourValueId) return product.images;

    const linkedToColour = product.images.filter(
      (img) => img.optionValueId === activeColourValueId
    );
    if (linkedToColour.length > 0) {
      return linkedToColour;
    }

    // Fallback: general/unlinked images, or all images if every image is linked to another colour
    const unlinked = product.images.filter((img) => img.optionValueId === null);
    return unlinked.length > 0 ? unlinked : product.images;
  }, [activeColourValueId, product.images]);

  const galleryKey = activeColourValueId ?? "default";
  const hasColourSelectorBelowGallery = Boolean(colourOption && colourOption.values.length > 0);

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
      {/* Left column (desktop) / Top (mobile): Product gallery + colour selector below */}
      <div className="space-y-5 lg:col-span-6">
        <ProductGallery
          key={galleryKey}
          images={displayedImages}
          productName={
            activeColourValue
              ? `${product.name} - ${activeColourValue.label}`
              : product.name
          }
        />

        {hasColourSelectorBelowGallery && colourOption && (
          <div className="space-y-2.5 border-t border-cotton-200 pt-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-[0.8125rem] font-bold tracking-[0.01em] text-ink">
                {colourOption.name}
              </p>
              {activeColourValue && (
                <p
                  aria-live="polite"
                  className="text-[0.875rem] font-bold text-indigo-vat"
                >
                  Selected: {activeColourValue.label}
                </p>
              )}
            </div>

            <div
              role="radiogroup"
              aria-label={`Select ${colourOption.name}`}
              className="flex flex-wrap gap-2.5"
            >
              {colourOption.values.map((val) => {
                const isSelected = activeColourValueId === val.id;
                const thumbImg = product.images.find(
                  (img) => img.optionValueId === val.id
                );
                return (
                  <button
                    key={val.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={!val.isAvailable}
                    onClick={() =>
                      setSelected((prev) => ({
                        ...prev,
                        [colourOption.id]: val.id,
                      }))
                    }
                    className={`inline-flex min-h-[48px] items-center gap-2.5 rounded-[4px] border px-2.5 py-1.5 text-[0.875rem] transition-colors ${
                      isSelected
                        ? "border-2 border-indigo-vat bg-cotton-100 font-bold text-ink"
                        : "border-cotton-200 bg-cotton-50 text-ink hover:border-indigo-vat/60"
                    } ${!val.isAvailable ? "cursor-not-allowed line-through opacity-45" : ""}`}
                  >
                    {thumbImg?.url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={thumbImg.url}
                        alt=""
                        aria-hidden="true"
                        className="h-8 w-8 shrink-0 rounded-[2px] object-cover"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className={`inline-block h-2.5 w-2.5 rounded-full border ${
                          isSelected
                            ? "border-indigo-vat bg-indigo-vat"
                            : "border-ink-soft/40 bg-transparent"
                        }`}
                      />
                    )}
                    <span>{val.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Right column: Product details & purchase options */}
      <div className="space-y-6 lg:col-span-6">
        <div className="space-y-3">
          <h1 className="type-h1 text-ink">{product.name}</h1>
          <div className="flex flex-wrap items-center gap-3">
            <StockBadge
              availability={product.availability}
              leadTimeDays={product.leadTimeDays}
            />
            {product.availability === "in_stock" && product.stockQuantity > 0 && (
              <span className="tabular-nums text-[0.875rem] text-ink-soft">
                {product.stockQuantity} available
              </span>
            )}
          </div>
          {product.shortDescription && (
            <p className="text-[1.0625rem] text-ink-soft">
              {product.shortDescription}
            </p>
          )}
        </div>

        {/* Option 1: Buy Directly through this website */}
        <div className="space-y-2">
          <p className="text-[0.8125rem] font-bold text-ink-soft">
            Option 1: Buy directly on this website
          </p>
          <AddToCartForm
            productId={product.id}
            basePricePaise={product.pricePaise}
            availability={product.availability}
            stockQuantity={product.stockQuantity}
            maxPerOrder={product.maxPerOrder}
            options={product.options}
            selectedOverride={selected}
            onSelectedChange={setSelected}
            hiddenOptionIds={
              hasColourSelectorBelowGallery && colourOption
                ? [colourOption.id]
                : []
            }
          />
        </div>

        {/* Option 2: Buy on Meesho (only when enabled, listed, and valid https:// URL) */}
        {canShowBuyOnMeesho(product) && product.meeshoUrl && (
          <div className="space-y-3 border border-cotton-200 bg-cotton-100 p-5">
            <p className="text-[0.8125rem] font-bold text-ink-soft">
              Option 2: Buy on Meesho
            </p>
            <p className="text-[0.9375rem] text-ink">
              Prefer shopping on Meesho? You can also purchase this product
              through our Meesho store.
            </p>
            <a
              href={product.meeshoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] border border-indigo-vat bg-cotton-50 px-5 text-[0.875rem] font-bold text-indigo-vat hover:bg-cotton-200/40"
            >
              Buy on Meesho
            </a>
            <p className="text-[0.8125rem] text-ink-soft">
              Opens the exact listing on Meesho. Orders placed on Meesho are
              completed and tracked separately from website orders.
            </p>
          </div>
        )}

        {/* Option 3: Ask the Seller About This Product */}
        <AskSellerModal
          productId={product.id}
          productName={product.name}
          whatsappNumber={whatsappNumber}
        />

        <StitchDivider />

        {product.description && (
          <section className="space-y-2">
            <h2 className="type-h3 text-ink">Description</h2>
            <p className="whitespace-pre-line text-ink-soft">
              {product.description}
            </p>
          </section>
        )}

        {product.materials && (
          <section className="space-y-2">
            <h2 className="type-h3 text-ink">Materials and care</h2>
            <p className="whitespace-pre-line text-ink-soft">
              {product.materials}
            </p>
          </section>
        )}

        {(product.leadTimeDays || defaultLeadTimeDays) && (
          <section className="space-y-1 text-[0.9375rem] text-ink-soft">
            <p>
              Estimated preparation time:{" "}
              <strong className="text-ink">
                {product.leadTimeDays ?? defaultLeadTimeDays} days
              </strong>
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
