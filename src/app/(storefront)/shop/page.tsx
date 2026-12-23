import type { Metadata } from "next";
import Link from "next/link";
import { CONFIRMED_CATEGORIES } from "@/lib/site";
import { LinkButton } from "@/components/ui/Button";
import { StitchDivider } from "@/components/ui/StitchDivider";

export const metadata: Metadata = { title: "Shop" };

export default function ShopPage() {
  return (
    <div className="site-container py-16 md:py-24">
      <div className="max-w-[64ch] space-y-4">
        <h1 className="type-h1 text-ink">Shop the collection</h1>
        <p className="text-[1.125rem] text-ink-soft">
          No products are published yet while the initial catalogue and real
          daylight photographs are being prepared.
        </p>
      </div>

      <StitchDivider className="my-10" />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {CONFIRMED_CATEGORIES.map((category) => (
          <Link
            key={category.slug}
            href={`/category/${category.slug}`}
            className="group border border-cotton-200 bg-cotton-100 p-5"
          >
            <h2 className="text-[1.0625rem] font-bold text-ink group-hover:underline underline-offset-4">
              {category.name}
            </h2>
            <p className="mt-1 text-[0.9375rem] text-ink-soft">
              {category.summary}
            </p>
          </Link>
        ))}
      </div>

      <div className="mt-12 border border-dashed border-cotton-200 bg-cotton-100 p-6">
        <p className="text-ink">
          Looking for something specific right now? Send a custom order request
          with your preferred item type, colours, and date.
        </p>
        <div className="mt-4">
          <LinkButton href="/custom-order" variant="primary">
            Request a custom piece
          </LinkButton>
        </div>
      </div>
    </div>
  );
}
