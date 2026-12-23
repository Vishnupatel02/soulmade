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
import { MeeshoSection } from "@/components/storefront/MeeshoSection";
import { TestimonialScreenshot } from "@/components/storefront/TestimonialScreenshot";

export default async function HomePage() {
  const [settings, { products: featuredProducts }] = await Promise.all([
    getPublicSiteSettings(),
    getPublicProducts({ featuredOnly: true, limit: 6 }),
  ]);

  const brandName = settings.storeName?.trim() || SITE_CONFIG.brandName;

  return (
    <>
      {/* 1. Full-width editorial hero with subtle logo watermark */}
      <section className="relative overflow-hidden bg-cotton-50">
        {/* Controlled-transparency brand watermark (never blocks interaction) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center md:justify-end md:pr-16"
        >
          <BrandLogo
            decorative
            className="h-[320px] w-[320px] object-contain opacity-[0.08] sm:h-[420px] sm:w-[420px] lg:h-[520px] lg:w-[520px]"
          />
        </div>

        <div className="site-container relative z-10 py-16 md:py-24 lg:py-28">
          <div className="max-w-[780px] space-y-6">
            <div className="space-y-2">
              <h1 className="font-display text-[clamp(3.25rem,2rem+5vw,6.25rem)] font-semibold leading-[0.98] tracking-[-0.03em] text-ink">
                {brandName}
              </h1>
              <p className="font-display text-[clamp(1.35rem,1.05rem+1.2vw,2.1rem)] font-normal tracking-[0.01em] text-ink-soft">
                {SITE_CONFIG.brandSubtitle}
              </p>
            </div>

            <p className="max-w-[56ch] text-[1.125rem] leading-relaxed text-ink-soft">
              Handcrafted crochet bouquets, mould art, resin art, and photo
              frames made to gift and keep.
            </p>

            {/* Prominent product search bar */}
            <div className="max-w-[580px] pt-1">
              <SearchBar />
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <LinkButton href="/shop" variant="primary">
                Shop the collection
              </LinkButton>
              <LinkButton href="/custom-order" variant="secondary">
                Request a custom gift
              </LinkButton>
            </div>
          </div>
        </div>
      </section>

      <StitchDivider />

      {/* 2. Primary categories */}
      <section className="site-container py-16 md:py-24">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="type-h2 text-ink">Browse by category</h2>
            <p className="mt-2 max-w-[54ch] text-ink-soft">
              Explore our main gift categories or browse all published pieces.
            </p>
          </div>
          <Link
            href="/shop"
            className="text-[0.9375rem] font-bold text-indigo-vat underline underline-offset-4"
          >
            View all products
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PRIMARY_NAV_CATEGORIES.map((category) => (
            <Link
              key={category.slug}
              href={`/category/${category.slug}`}
              className="group flex flex-col border border-cotton-200 bg-cotton-100 p-5 hover:border-indigo-vat"
            >
              <h3 className="font-display text-[1.35rem] font-medium text-ink group-hover:underline underline-offset-4">
                {category.name}
              </h3>
              <p className="mt-2 text-[0.9375rem] text-ink-soft">
                {category.summary}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <StitchDivider />

      {/* 3. Featured products */}
      <section className="site-container py-16 md:py-24">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="type-h2 text-ink">Featured pieces</h2>
          {featuredProducts.length > 0 && (
            <Link
              href="/shop"
              className="text-[0.9375rem] font-bold text-indigo-vat underline underline-offset-4"
            >
              See all products
            </Link>
          )}
        </div>

        {featuredProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-6 md:grid-cols-3">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="max-w-[60ch] space-y-4">
            <p className="text-ink-soft">
              No products are featured yet. Once products and their real
              photographs are published in the admin panel, featured pieces will
              appear here.
            </p>
            <div className="pt-2">
              <LinkButton href="/custom-order" variant="secondary">
                Ask about a made-to-order piece
              </LinkButton>
            </div>
          </div>
        )}
      </section>

      {/* 4. Optional Meesho sales channel section */}
      <MeeshoSection
        meeshoShopUrl={settings.meeshoShopUrl}
        enabled={settings.meeshoSectionEnabled}
      />

      <StitchDivider />

      {/* 5. Customer testimonials (real WhatsApp feedback collage, no invented text) */}
      <section className="site-container py-16 md:py-24">
        <div className="mb-8 max-w-[60ch] space-y-2">
          <h2 className="type-h2 text-ink">What our customers say</h2>
          <p className="font-display italic text-[1.0625rem] text-ink-soft">
            Real notes from real makers and friends.
          </p>
        </div>

        <div className="mx-auto max-w-[920px] space-y-6">
          {TESTIMONIAL_SCREENSHOTS.map((shot) => (
            <TestimonialScreenshot
              key={shot.src}
              src={shot.src}
              alt={shot.alt}
            />
          ))}
        </div>
      </section>

      <StitchDivider />

      {/* 6. Instagram section (directly below customer testimonials) */}
      <section className="site-container py-16 md:py-20">
        <div className="flex flex-col items-start justify-between gap-6 border border-cotton-200 bg-cotton-100 p-6 sm:flex-row sm:items-center md:p-8">
          <div className="space-y-2">
            <h2 className="type-h2 text-ink">Follow us on Instagram</h2>
            <p className="max-w-[54ch] text-ink-soft">
              See recent handmade pieces and work-in-progress updates at{" "}
              <strong className="text-ink">{SITE_CONFIG.instagramHandle}</strong>.
            </p>
          </div>
          <a
            href={SITE_CONFIG.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-[4px] bg-indigo-vat px-5 text-[0.875rem] font-bold text-cotton-50 hover:bg-indigo-vat-hover"
          >
            {SITE_CONFIG.instagramHandle}
          </a>
        </div>
      </section>

      {/* 7. Custom order call to action on indigo ground with marigold button */}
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
