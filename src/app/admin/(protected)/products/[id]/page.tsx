import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import {
  categories,
  productImages,
  productOptions,
  productOptionValues,
  products,
} from "@/db/schema";
import { resolveProductImageUrl } from "@/lib/images";
import { AdminProductForm } from "@/components/admin/ProductForm";
import { ProductMediaAndOptions } from "@/components/admin/ProductMediaAndOptions";

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const db = getDb();

  const [product] = await db
    .select()
    .from(products)
    .where(eq(products.id, id))
    .limit(1);
  if (!product) notFound();

  const [catRows, imagesRaw, optionsRaw] = await Promise.all([
    db
      .select({ id: categories.id, name: categories.name })
      .from(categories)
      .where(isNull(categories.archivedAt))
      .orderBy(asc(categories.sortOrder), asc(categories.name)),
    db
      .select()
      .from(productImages)
      .where(eq(productImages.productId, product.id))
      .orderBy(asc(productImages.sortOrder)),
    db
      .select()
      .from(productOptions)
      .where(eq(productOptions.productId, product.id))
      .orderBy(asc(productOptions.sortOrder)),
  ]);

  const options = await Promise.all(
    optionsRaw.map(async (opt) => {
      const vals = await db
        .select()
        .from(productOptionValues)
        .where(eq(productOptionValues.optionId, opt.id))
        .orderBy(asc(productOptionValues.sortOrder));
      return {
        id: opt.id,
        name: opt.name,
        inputType: opt.inputType,
        values: vals.map((v) => ({
          id: v.id,
          label: v.label,
          priceDeltaPaise: v.priceDeltaPaise,
        })),
      };
    })
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="type-h1 text-ink">Edit product</h1>
        <div className="flex gap-4 text-[0.875rem]">
          {product.status === "published" && (
            <Link
              href={`/product/${product.slug}`}
              target="_blank"
              className="font-bold text-indigo-vat underline underline-offset-4"
            >
              Preview live page
            </Link>
          )}
          <Link
            href="/admin/products"
            className="font-bold text-ink underline underline-offset-4"
          >
            Back to products
          </Link>
        </div>
      </div>

      <AdminProductForm categories={catRows} product={product} />

      <ProductMediaAndOptions
        productId={product.id}
        images={imagesRaw.map((img) => ({
          id: img.id,
          url: resolveProductImageUrl(img.cloudinaryPublicId),
          altText: img.altText,
        }))}
        options={options}
      />
    </div>
  );
}
