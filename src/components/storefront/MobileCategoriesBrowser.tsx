"use client";

import { useState } from "react";
import Link from "next/link";
import { PRIMARY_NAV_CATEGORIES } from "@/lib/site";
import type { PublicProductCard } from "@/modules/catalog/queries";
import { ProductCard } from "@/components/storefront/ProductCard";
import { SearchBar } from "@/components/storefront/SearchBar";

export function MobileCategoriesBrowser({
  products,
}: {
  products: PublicProductCard[];
}) {
  const [selectedSlug, setSelectedSlug] = useState<string>(
    PRIMARY_NAV_CATEGORIES[0].slug
  );

  const selectedCategory =
    PRIMARY_NAV_CATEGORIES.find((c) => c.slug === selectedSlug) ??
    PRIMARY_NAV_CATEGORIES[0];

  const categoryProducts = products.filter(
    (p) => p.categorySlug === selectedSlug
  );

  return (
    <div className="md:hidden">
      {/* Mobile search bar with search & microphone icons */}
      <div className="border-b border-cotton-200 bg-cotton-50 px-3 py-2.5">
        <SearchBar
          inputId="mobile-categories-search"
          compact
          placeholder="Search bouquets, resin art..."
        />
      </div>

      {/* Two-column marketplace layout: compact left vertical sidebar + right product area */}
      <div className="flex min-h-[calc(100vh-240px)] items-stretch">
        {/* Left vertical category sidebar */}
        <aside
          aria-label="Mobile category sidebar"
          className="no-scrollbar w-[96px] shrink-0 overflow-y-auto border-r border-cotton-200 bg-cotton-100 sm:w-[116px]"
        >
          <ul className="divide-y divide-cotton-200/70">
            {PRIMARY_NAV_CATEGORIES.map((category) => {
              const active = category.slug === selectedSlug;
              return (
                <li key={category.slug}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedSlug(category.slug)}
                    className={`flex min-h-[56px] w-full items-center justify-center px-2 py-2.5 text-center text-[0.75rem] leading-tight transition-colors ${
                      active
                        ? "border-l-[3px] border-indigo-vat bg-cotton-50 font-bold text-indigo-vat"
                        : "text-ink-soft hover:bg-cotton-50/50 hover:text-ink"
                    }`}
                  >
                    <span>{category.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Right product listing area */}
        <div className="min-w-0 flex-1 overflow-y-auto bg-cotton-50 p-3">
          <div className="mb-3 flex items-baseline justify-between gap-2 border-b border-cotton-200/80 pb-2">
            <h1 className="font-display text-[1.25rem] font-semibold text-ink">
              {selectedCategory.name}
            </h1>
            <Link
              href={`/category/${selectedCategory.slug}`}
              className="shrink-0 text-[0.75rem] font-bold text-indigo-vat underline underline-offset-4"
            >
              View page
            </Link>
          </div>

          {categoryProducts.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">
              {categoryProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="space-y-3 border border-dashed border-cotton-200 bg-cotton-100 p-4 text-[0.875rem]">
              <p className="font-bold text-ink">
                No {selectedCategory.name.toLowerCase()} published yet
              </p>
              <p className="text-ink-soft">{selectedCategory.summary}</p>
              <Link
                href="/custom-order"
                className="inline-flex min-h-[40px] items-center rounded-[4px] bg-indigo-vat px-3.5 text-[0.8125rem] font-bold text-cotton-50"
              >
                Request custom gift
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
