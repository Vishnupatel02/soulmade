import type { Metadata } from "next";
import Link from "next/link";
import { PRIMARY_NAV_CATEGORIES } from "@/lib/site";
import { getPublicProducts } from "@/modules/catalog/queries";
import { MobileCategoriesBrowser } from "@/components/storefront/MobileCategoriesBrowser";

export const metadata: Metadata = {
  title: "Categories",
};

export default async function CategoriesPage() {
  const { products } = await getPublicProducts({ limit: 120 });

  return (
    <>
      {/* Mobile-only marketplace-style two-column category browser */}
      <MobileCategoriesBrowser products={products} />

      {/* Desktop/tablet standard category cards layout (no vertical sidebar) */}
      <div className="site-container hidden py-14 md:block md:py-20">
        <div className="mb-8 max-w-[60ch] space-y-2">
          <h1 className="type-h1 text-ink">Browse by category</h1>
          <p className="text-[1.0625rem] text-ink-soft">
            Explore our handcrafted gift categories.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-6 lg:grid-cols-3">
          {PRIMARY_NAV_CATEGORIES.map((category) => (
            <Link
              key={category.slug}
              href={`/category/${category.slug}`}
              className="group flex flex-col border border-cotton-200 bg-cotton-100 p-6 hover:border-indigo-vat"
            >
              <h2 className="font-display text-[1.45rem] font-medium text-ink group-hover:underline underline-offset-4">
                {category.name}
              </h2>
              <p className="mt-2 text-[0.9375rem] text-ink-soft">
                {category.summary}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
