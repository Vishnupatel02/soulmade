import Link from "next/link";
import type { PublicProductCard } from "@/modules/catalog/queries";
import { canShowBuyOnMeesho } from "@/lib/validation";
import { Price } from "@/components/ui/Price";
import { StockBadge } from "@/components/ui/StockBadge";

export function ProductCard({ product }: { product: PublicProductCard }) {
  return (
    <article className="product-card group flex flex-col">
      <div className="stitch-frame bg-cotton-100">
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2px] bg-cotton-100">
          <Link
            href={`/product/${product.slug}`}
            aria-label={`View ${product.name}`}
            className="block h-full w-full"
          >
            {product.primaryImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.primaryImageUrl}
                alt={product.primaryImageAlt}
                loading="lazy"
                className="product-card-image h-full w-full object-cover"
              />
            ) : (
              <div className="product-card-image flex h-full w-full items-center justify-center p-4 text-center text-[0.875rem] text-ink-soft">
                Photo pending
              </div>
            )}
          </Link>

          {/* Compact hover/focus reveal panel (desktop pointer devices; touch uses static info below) */}
          <div
            aria-hidden="false"
            className="product-card-reveal pointer-events-none absolute inset-x-0 bottom-0 hidden border-t border-cotton-200 bg-cotton-50/95 p-3 md:block"
          >
            <div className="space-y-1.5">
              <p className="truncate text-[0.875rem] font-bold text-ink">
                {product.name}
              </p>
              <div className="flex items-center justify-between gap-2 text-[0.8125rem]">
                <Price paise={product.pricePaise} className="font-bold" />
                <span className="text-ink-soft">
                  {product.availability === "in_stock"
                    ? "In stock"
                    : product.availability === "made_to_order"
                      ? "Made to order"
                      : "Sold out"}
                </span>
              </div>
              <Link
                href={`/product/${product.slug}`}
                tabIndex={-1}
                className="pointer-events-auto inline-flex min-h-[36px] w-full items-center justify-center rounded-[2px] bg-indigo-vat px-3 text-[0.8125rem] font-bold text-cotton-50 hover:bg-indigo-vat-hover"
              >
                View product
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Always-visible accessible metadata (touch-friendly, zero layout shift) */}
      <Link href={`/product/${product.slug}`} className="mt-3 block">
        <h3 className="text-[1rem] font-bold leading-snug text-ink group-hover:underline underline-offset-4">
          {product.name}
        </h3>
      </Link>

      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
        <Price
          paise={product.pricePaise}
          className="text-[0.9375rem] font-bold"
        />
        {product.compareAtPricePaise &&
          product.compareAtPricePaise > product.pricePaise && (
            <Price
              paise={product.compareAtPricePaise}
              className="text-[0.875rem] text-ink-soft line-through"
            />
          )}
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <StockBadge
          availability={product.availability}
          leadTimeDays={product.leadTimeDays}
        />
        {canShowBuyOnMeesho(product) && product.meeshoUrl && (
          <a
            href={product.meeshoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[0.8125rem] font-bold text-indigo-vat underline underline-offset-4"
          >
            Buy on Meesho
          </a>
        )}
      </div>
    </article>
  );
}
