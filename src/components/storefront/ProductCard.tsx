import Link from "next/link";
import type { PublicProductCard } from "@/modules/catalog/queries";
import { canShowBuyOnMeesho } from "@/lib/validation";
import { Price } from "@/components/ui/Price";
import { StockBadge } from "@/components/ui/StockBadge";

export function ProductCard({ product }: { product: PublicProductCard }) {
  return (
    <article className="flex flex-col">
      <Link href={`/product/${product.slug}`} className="group block">
        <div className="stitch-frame bg-cotton-100">
          <div className="aspect-[4/5] w-full overflow-hidden rounded-[2px] bg-cotton-100">
            {product.primaryImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.primaryImageUrl}
                alt={product.primaryImageAlt}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center p-4 text-center text-[0.875rem] text-ink-soft">
                Photo pending
              </div>
            )}
          </div>
        </div>

        <h3 className="mt-3 text-[1rem] font-bold leading-snug text-ink group-hover:underline underline-offset-4">
          {product.name}
        </h3>
      </Link>

      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
        <Price paise={product.pricePaise} className="text-[0.9375rem] font-bold" />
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
