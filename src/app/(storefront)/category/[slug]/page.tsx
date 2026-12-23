import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CONFIRMED_CATEGORIES } from "@/lib/site";
import { LinkButton } from "@/components/ui/Button";
import { StitchDivider } from "@/components/ui/StitchDivider";

export async function generateStaticParams() {
  return CONFIRMED_CATEGORIES.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = CONFIRMED_CATEGORIES.find((c) => c.slug === slug);
  return { title: category ? category.name : "Category" };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = CONFIRMED_CATEGORIES.find((c) => c.slug === slug);
  if (!category) notFound();

  return (
    <div className="site-container py-16 md:py-24">
      <div className="max-w-[64ch] space-y-4">
        <h1 className="type-h1 text-ink">{category.name}</h1>
        <p className="text-[1.125rem] text-ink-soft">{category.summary}</p>
      </div>

      <StitchDivider className="my-10" />

      <div className="max-w-[58ch] space-y-4 border border-dashed border-cotton-200 bg-cotton-100 p-6">
        <p className="font-bold text-ink">No items listed in this category yet</p>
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
    </div>
  );
}
