import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import {
  PRIMARY_NAV_CATEGORIES,
  SITE_CONFIG,
  TESTIMONIAL_SCREENSHOTS,
} from "@/lib/site";
import {
  getPublicProducts,
  getPublicSiteSettings,
} from "@/modules/catalog/queries";
import { LinkButton } from "@/components/ui/Button";
import { StitchDivider } from "@/components/ui/StitchDivider";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { SearchBar } from "@/components/storefront/SearchBar";
import { ProductCard } from "@/components/storefront/ProductCard";
import { TestimonialScreenshot } from "@/components/storefront/TestimonialScreenshot";

export default async function HomePage() {
  const [settings, { products: publishedProducts }] = await Promise.all([
    getPublicSiteSettings(),
    getPublicProducts({ limit: 6 }),
  ]);

  // Show featured products first, automatically including newly published pieces.
  const homepageProducts = [...publishedProducts].sort(
    (a, b) => Number(b.isFeatured) - Number(a.isFeatured)
  );

  const brandName = settings.storeName?.trim() || SITE_CONFIG.brandName;
  const availableTestimonials = TESTIMONIAL_SCREENSHOTS.filter((shot) =>
    fs.existsSync(path.join(process.cwd(), "public", shot.src.replace(/^\/+/, "")))
  );

  return (
    <>
      {/* 1. Full-width editorial hero with large transparent logo watermark behind content */}
      <section className="relative overflow-hidden bg-cotton-50">
        {/* Subtle large brand watermark behind heading and description */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <BrandLogo
            decorative
            eager
            className="h-auto w-[min(92vw,520px)] object-contain opacity-[0.16] mix-blend-multiply sm:w-[min(80vw,640px)] lg:w-[min(65vw,820px)]"
          />
        </div>

        <div className="site-container relative z-10 py-16 md:py-24 lg:py-28">
          <div className="mx-auto flex max-w-[780px] flex-col items-center space-y-6 text-center">
            <div className="space-y-2">
              <h1 className="font-brand text-[clamp(3.6rem,2.3rem+5.2vw,6.75rem)] font-semibold leading-[0.95] tracking-[0.02em] text-ink">
                {brandName}
              </h1>
              <p className="font-brand text-[clamp(1.45rem,1.1rem+1.3vw,2.25rem)] font-medium tracking-[0.08em] text-ink-soft">
                {SITE_CONFIG.brandSubtitle}
              </p>
            </div>

            <p className="mx-auto max-w-[56ch] text-[1.125rem] leading-relaxed text-ink-soft">
              Every Creation Tells a Story, Every Gift Holds a Heart. 💗
            </p>

            {/* Desktop hero search bar (mobile uses the sticky header search bar only) */}
            <div className="mx-auto hidden w-full max-w-[580px] pt-1 lg:block">
              <SearchBar />
            </div>

            <div className="grid w-full max-w-[420px] grid-cols-2 items-stretch gap-2.5 pt-2 sm:flex sm:max-w-none sm:flex-wrap sm:items-center sm:justify-center sm:gap-4">
              <LinkButton
                href="/shop"
                variant="primary"
                className="px-3 text-center text-[0.8125rem] leading-tight sm:px-5 sm:text-[0.875rem]"
              >
                Shop the collection
              </LinkButton>
              <LinkButton
                href="/custom-order"
                variant="secondary"
                className="px-3 text-center text-[0.8125rem] leading-tight sm:px-5 sm:text-[0.875rem]"
              >
                Request a custom gift
              </LinkButton>
            </div>
          </div>
        </div>
      </section>

      <StitchDivider className="hidden md:block" />

      {/* 2. Compact single-row categories (fits in one row on desktop; smooth horizontal scroll on mobile) */}
      <section className="site-container py-8 md:py-12">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="type-h2 text-ink">Browse by category</h2>
            <p className="mt-1 max-w-[54ch] text-[0.9375rem] text-ink-soft">
              Explore our main gift categories or browse all published pieces.
            </p>
          </div>
          <Link
            href="/shop"
            className="text-[0.875rem] font-bold text-indigo-vat underline underline-offset-4"
          >
            View all products
          </Link>
        </div>

        <div className="no-scrollbar flex flex-nowrap items-stretch gap-2.5 overflow-x-auto pb-1">
          {PRIMARY_NAV_CATEGORIES.map((category) => (
            <Link
              key={category.slug}
              href={`/category/${category.slug}`}
              className="group flex min-w-0 shrink-0 flex-col justify-center border border-cotton-200 bg-cotton-100 px-3.5 py-2.5 hover:border-indigo-vat md:flex-1 md:px-4 md:py-3"
            >
              <span className="whitespace-nowrap font-display text-[1rem] font-medium leading-tight text-ink group-hover:underline underline-offset-4 md:text-[1.0625rem]">
                {category.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <StitchDivider />

      {/* 3. Featured / published products */}
      <section className="site-container py-16 md:py-24">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="type-h2 text-ink">Featured pieces</h2>
          {homepageProducts.length > 0 && (
            <Link
              href="/shop"
              className="text-[0.9375rem] font-bold text-indigo-vat underline underline-offset-4"
            >
              See all products
            </Link>
          )}
        </div>

        {homepageProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-6 md:grid-cols-3">
            {homepageProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="max-w-[60ch] space-y-4">
            <p className="text-ink-soft">
              No products are published yet. Once products and their real
              photographs are published in the admin panel, they will appear
              here.
            </p>
            <div className="pt-2">
              <LinkButton href="/custom-order" variant="secondary">
                Ask about a made-to-order piece
              </LinkButton>
            </div>
          </div>
        )}
      </section>

      {/* 4. About the craft */}
      <StitchDivider />
      <section className="site-container py-16 md:py-24">
        <div className="mx-auto max-w-[66ch] space-y-5 text-center">
          <h2 className="type-h2 mx-auto text-ink">About the craft</h2>
          <p className="text-[1.0625rem] leading-[1.75] text-ink-soft">
            Every piece at SOULMADE begins with an idea and takes shape through
            patience, creativity and the warmth of handmade craftsmanship. From
            carefully crocheted flowers to thoughtfully designed resin art,
            mould art and photo frames, every creation is made with attention to
            detail and a little piece of heart.
          </p>
          <p className="font-display text-[1.15rem] italic leading-relaxed text-ink">
            We believe handmade gifts are more than just objects. They carry
            memories, emotions and stories worth keeping.
          </p>
        </div>
      </section>

      {/* 5. Customer testimonials (only rendered when real screenshot files exist) */}
      {availableTestimonials.length > 0 && (
        <>
          <StitchDivider />
          <section className="site-container py-16 md:py-24">
            <div className="mb-8 max-w-[60ch] space-y-2">
              <h2 className="type-h2 text-ink">What our customers say</h2>
              <p className="font-display italic text-[1.0625rem] text-ink-soft">
                Real notes from real makers and friends.
              </p>
            </div>

            <div className="mx-auto max-w-[920px] space-y-6">
              {availableTestimonials.map((shot) => (
                <TestimonialScreenshot
                  key={shot.src}
                  src={shot.src}
                  alt={shot.alt}
                />
              ))}
            </div>
          </section>
        </>
      )}

      {/* 6. Custom order call to action on indigo ground with marigold button */}
      <section className="bg-indigo-vat text-cotton-50">
        <div className="site-container py-16 md:py-24">
          <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
            <div className="space-y-4 md:col-span-8">
              <h2 className="type-h2 text-cotton-50">
                Looking for a custom colour, size, or gift?
              </h2>
              <p className="max-w-[58ch] text-cotton-50/85">
                Share what you have in mind, any reference colours, your budget
                range, and when you need it. Every request is reviewed personally
                before quoting a timeline and price.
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
    </>
  );
}
