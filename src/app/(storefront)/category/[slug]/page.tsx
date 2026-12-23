import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getPublicCategories,
  getPublicProducts,
} from "@/modules/catalog/queries";
import { LinkButton } from "@/components/ui/Button";
import { StitchDivider } from "@/components/ui/StitchDivider";
import { ProductCard } from "@/components/storefront/ProductCard";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { categories } = await getPublicCategories();
  const category = categories.find((c) => c.slug === slug);
  return { title: category ? category.name : "Category" };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ categories }, { products }] = await Promise.all([
    getPublicCategories(),
    getPublicProducts({ categorySlug: slug }),
  ]);

  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  return (
    <div className="site-container py-14 md:py-20">
      <div className="max-w-[64ch] space-y-3">
        <h1 className="type-h1 text-ink">{category.name}</h1>
        {category.description && (
          <p className="text-[1.0625rem] text-ink-soft">
            {category.description}
          </p>
        )}
      </div>

      <StitchDivider className="my-10" />

      {products.length > 0 ? (
        <div className="grid grid-cols-2 gap-6 md:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="max-w-[58ch] space-y-4 border border-dashed border-cotton-200 bg-cotton-100 p-6">
          <p className="font-bold text-ink">
            No items listed in this category yet
          </p>
          <p className="text-[0.9375rem] text-ink-soft">
            Products will appear here once added and published from the admin
            catalogue. If you would like a piece made to order, send a custom
            request.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <LinkButton href="/custom-order" variant="primary">
              Request a custom piece
            </LinkButton>
            <LinkButton href="/shop" variant="secondary">
              Back to all categories
            </LinkButton>
          </div>
        </div>
      )}
    </div>
  );
}
