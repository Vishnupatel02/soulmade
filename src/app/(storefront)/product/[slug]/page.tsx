import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getPublicProductBySlug,
  getPublicSiteSettings,
} from "@/modules/catalog/queries";
import { ProductDetailClient } from "@/components/storefront/ProductDetailClient";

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

      <ProductDetailClient
        product={product}
        whatsappNumber={settings.whatsappNumber}
        defaultLeadTimeDays={settings.defaultLeadTimeDays}
      />
    </div>
  );
}
