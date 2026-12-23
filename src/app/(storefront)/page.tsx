import Link from "next/link";
import { CONFIRMED_CATEGORIES, SITE_CONFIG } from "@/lib/site";
import { LinkButton } from "@/components/ui/Button";
import { StitchDivider } from "@/components/ui/StitchDivider";

export default function HomePage() {
  return (
    <>
      {/* 1. Hero section: honest headline, real photo mat reserved for maker photos */}
      <section className="site-container py-16 md:py-24">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-6 lg:col-span-7">
            <h1 className="type-display text-ink">
              Crochet pieces made slowly, by hand
            </h1>
            <p className="max-w-[54ch] text-[1.125rem] leading-relaxed text-ink-soft">
              {SITE_CONFIG.brandName} brings together flower bouquets, everyday
              bags, chains and accessories, decorative flowers, home
              decorations, and made-to-order gifts crafted to request.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <LinkButton href="/shop" variant="primary">
                Shop the collection
              </LinkButton>
              <LinkButton href="/custom-order" variant="secondary">
                Request a custom piece
              </LinkButton>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="stitch-frame bg-cotton-100">
              <div className="flex aspect-[4/5] w-full flex-col justify-end rounded-[2px] border border-cotton-200 bg-cotton-100 p-6">
                <p className="font-display text-[1.25rem] text-ink">
                  First photo set pending
                </p>
                <p className="mt-2 max-w-[34ch] text-[0.875rem] text-ink-soft">
                  Real daylight photographs of finished crochet bouquets and bags
                  will appear here once uploaded in the admin panel. No stock
                  imagery is used.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <StitchDivider />

      {/* 2. Category strip: confirmed product categories */}
      <section className="site-container py-16 md:py-24">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="type-h2 text-ink">Browse by category</h2>
            <p className="mt-2 max-w-[54ch] text-ink-soft">
              Choose a category to see available items or send a custom order
              enquiry.
            </p>
          </div>
          <Link
            href="/shop"
            className="text-[0.9375rem] font-bold text-indigo-vat underline underline-offset-4"
          >
            View all categories
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {CONFIRMED_CATEGORIES.map((category) => (
            <Link
              key={category.slug}
              href={`/category/${category.slug}`}
              className="group flex flex-col border border-cotton-200 bg-cotton-100 p-5"
            >
              <div className="flex aspect-[4/3] w-full items-center justify-center border border-dashed border-cotton-200 bg-cotton-50 p-4 text-center">
                <span className="text-[0.875rem] text-ink-soft">
                  Category photo pending
                </span>
              </div>
              <h3 className="mt-4 text-[1.0625rem] font-bold text-ink group-hover:underline underline-offset-4">
                {category.name}
              </h3>
              <p className="mt-1 text-[0.9375rem] text-ink-soft">
                {category.summary}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <StitchDivider />

      {/* 3. Selected products: honest empty state until real catalogue is added */}
      <section className="site-container py-16 md:py-24">
        <div className="max-w-[60ch] space-y-4">
          <h2 className="type-h2 text-ink">Featured pieces</h2>
          <p className="text-ink-soft">
            No products are listed yet while the initial catalogue and
            photographs are being prepared. Once published in the admin panel,
            featured pieces will appear here with real prices and availability.
          </p>
          <div className="pt-2">
            <LinkButton href="/custom-order" variant="secondary">
              Ask about a made-to-order piece
            </LinkButton>
          </div>
        </div>
      </section>

      {/* 4. Custom order call to action on indigo ground with marigold button */}
      <section className="bg-indigo-vat text-cotton-50">
        <div className="site-container py-16 md:py-24">
          <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
            <div className="space-y-4 md:col-span-8">
              <h2 className="type-h2 text-cotton-50">
                Looking for a custom colour, size, or gift?
              </h2>
              <p className="max-w-[58ch] text-cotton-50/85">
                Share what you have in mind, any reference colours, your budget
                range, and when you need it. The maker reviews every request
                personally before quoting a timeline and price.
              </p>
            </div>
            <div className="md:col-span-4 md:text-right">
              <LinkButton href="/custom-order" variant="marigold">
                Start a custom request
              </LinkButton>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Maker note */}
      <section className="site-container py-16 md:py-24">
        <div className="max-w-[64ch] space-y-4">
          <h2 className="type-h2 text-ink">About the craft</h2>
          <p className="text-ink-soft">
            Every bouquet, bag, flower, and decorative piece is crocheted by
            hand rather than machine-knit. Because each piece takes time to
            shape and finish, some items are kept in stock while others are made
            to order. The maker story in her own words will be added here once
            confirmed.
          </p>
          <Link
            href="/about"
            className="inline-block text-[0.9375rem] font-bold text-indigo-vat underline underline-offset-4"
          >
            Read more about the craft
          </Link>
        </div>
      </section>
    </>
  );
}
