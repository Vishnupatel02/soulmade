import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getPublicProductBySlug,
  getPublicSiteSettings,
} from "@/modules/catalog/queries";
import { StockBadge } from "@/components/ui/StockBadge";
import { StitchDivider } from "@/components/ui/StitchDivider";
import { ProductGallery } from "@/components/storefront/ProductGallery";
import { AddToCartForm } from "@/components/storefront/AddToCartForm";
import { AskSellerModal } from "@/components/storefront/AskSellerModal";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getPublicProductBySlug(slug);
  return {
    title: product ? product.name : "Product",
    description: product?.shortDescription ?? undefined,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([
    getPublicProductBySlug(slug),
    getPublicSiteSettings(),
  ]);

  if (!product) notFound();

  return (
    <div className="site-container py-10 md:py-16">
      <nav aria-label="Breadcrumb" className="mb-6 text-[0.875rem] text-ink-soft">
        <Link href="/shop" className="hover:text-ink hover:underline underline-offset-4">
          Shop
        </Link>
        <span className="mx-2">/</span>
        <Link
          href={`/category/${product.categorySlug}`}
          className="hover:text-ink hover:underline underline-offset-4"
        >
          {product.categoryName}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-ink">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <ProductGallery images={product.images} productName={product.name} />
        </div>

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

          <AddToCartForm
            productId={product.id}
            basePricePaise={product.pricePaise}
            availability={product.availability}
            stockQuantity={product.stockQuantity}
            maxPerOrder={product.maxPerOrder}
            options={product.options}
          />

          {/* Optional Meesho marketplace listing link (only shown when real URL is set) */}
          {product.meeshoUrl && (
            <div className="border border-cotton-200 bg-cotton-100 p-4">
              <p className="text-[0.875rem] text-ink">
                Prefer ordering via Meesho? This item has a verified listing:
              </p>
              <a
                href={product.meeshoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex min-h-[40px] items-center text-[0.9375rem] font-bold text-indigo-vat underline underline-offset-4"
              >
                Available on Meesho
              </a>
            </div>
          )}

          {/* Priority feature: Ask the Seller About This Product */}
          <AskSellerModal
            productId={product.id}
            productName={product.name}
            whatsappNumber={settings.whatsappNumber}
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

          {(product.leadTimeDays || settings.defaultLeadTimeDays) && (
            <section className="space-y-1 text-[0.9375rem] text-ink-soft">
              <p>
                Estimated preparation time:{" "}
                <strong className="text-ink">
                  {product.leadTimeDays ?? settings.defaultLeadTimeDays} days
                </strong>
              </p>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
