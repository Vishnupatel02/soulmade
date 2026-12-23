import type { Metadata } from "next";
import Link from "next/link";
import {
  getPublicCategories,
  getPublicProducts,
  type CatalogSort,
} from "@/modules/catalog/queries";
import { LinkButton } from "@/components/ui/Button";
import { StitchDivider } from "@/components/ui/StitchDivider";
import { ProductCard } from "@/components/storefront/ProductCard";
import { SearchBar } from "@/components/storefront/SearchBar";

export const metadata: Metadata = { title: "Shop" };

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; sort?: string }>;
}) {
  const sp = await searchParams;
  const query = sp.q?.trim() ?? "";
  const categorySlug = sp.category?.trim() || undefined;
  const sort: CatalogSort =
    sp.sort === "price_asc" || sp.sort === "price_desc" ? sp.sort : "newest";

  const [{ categories }, { products, dbAvailable }] = await Promise.all([
    getPublicCategories(),
    getPublicProducts({ categorySlug, query, sort }),
  ]);

  return (
    <div className="site-container py-14 md:py-20">
      <div className="max-w-[64ch] space-y-3">
        <h1 className="type-h1 text-ink">Shop the collection</h1>
        <p className="text-[1.0625rem] text-ink-soft">
          Search by product name, category, material, or gift type (for example:
          flower gift, bouquet, resin art, photo frame).
        </p>
      </div>

      <div className="mt-6 max-w-[680px]">
        <SearchBar key={query} initialQuery={query} />
      </div>

      {/* Category & sort filter bar */}
      <form
        method="GET"
        action="/shop"
        className="mt-8 grid grid-cols-1 gap-4 border border-cotton-200 bg-cotton-100 p-4 sm:grid-cols-12 sm:items-end"
      >
        <div className="flex flex-col gap-1 sm:col-span-5">
          <label
            htmlFor="shop-q"
            className="text-[0.8125rem] font-bold text-ink"
          >
            Search
          </label>
          <input
            id="shop-q"
            name="q"
            type="search"
            defaultValue={query}
            placeholder="Bouquet, bag, tulip..."
            className="min-h-[44px] rounded-[2px] border border-cotton-200 bg-cotton-50 px-3 text-ink"
          />
        </div>

        <div className="flex flex-col gap-1 sm:col-span-3">
          <label
            htmlFor="shop-category"
            className="text-[0.8125rem] font-bold text-ink"
          >
            Category
          </label>
          <select
            id="shop-category"
            name="category"
            defaultValue={categorySlug ?? ""}
            className="min-h-[44px] rounded-[2px] border border-cotton-200 bg-cotton-50 px-3 text-ink"
          >
            <option value="">All categories</option>
            {categories.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1 sm:col-span-2">
          <label
            htmlFor="shop-sort"
            className="text-[0.8125rem] font-bold text-ink"
          >
            Sort
          </label>
          <select
            id="shop-sort"
            name="sort"
            defaultValue={sort}
            className="min-h-[44px] rounded-[2px] border border-cotton-200 bg-cotton-50 px-3 text-ink"
          >
            <option value="newest">Newest</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <button
            type="submit"
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-[4px] bg-indigo-vat px-4 text-[0.875rem] font-bold text-cotton-50 hover:bg-indigo-vat-hover"
          >
            Apply
          </button>
        </div>
      </form>

      <StitchDivider className="my-10" />

      {products.length > 0 ? (
        <div className="grid grid-cols-2 gap-6 md:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          <div className="max-w-[60ch] space-y-3 border border-dashed border-cotton-200 bg-cotton-100 p-6">
            <p className="font-bold text-ink">
              {query || categorySlug
                ? "No matching products found"
                : "No products are published yet"}
            </p>
            <p className="text-[0.9375rem] text-ink-soft">
              {!dbAvailable
                ? "Connect PostgreSQL via DATABASE_URL in .env.local and add products from the admin panel to display live inventory here."
                : "Once products are added and published in the admin panel, they will appear here with real prices and availability."}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <LinkButton href="/custom-order" variant="primary">
                Request a custom piece
              </LinkButton>
              {(query || categorySlug) && (
                <LinkButton href="/shop" variant="secondary">
                  Clear filters
                </LinkButton>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <Link
                key={category.slug}
                href={`/category/${category.slug}`}
                className="group border border-cotton-200 bg-cotton-100 p-5"
              >
                <h2 className="text-[1.0625rem] font-bold text-ink group-hover:underline underline-offset-4">
                  {category.name}
                </h2>
                {category.description && (
                  <p className="mt-1 text-[0.9375rem] text-ink-soft">
                    {category.description}
                  </p>
                )}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
