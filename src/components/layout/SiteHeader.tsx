"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PRIMARY_NAV_CATEGORIES, SITE_CONFIG } from "@/lib/site";
import { buildWhatsAppUrl } from "@/lib/validation";
import { StitchDivider } from "@/components/ui/StitchDivider";
import { BrandLogo } from "@/components/ui/BrandLogo";

const SECONDARY_LINKS = [
  { href: "/shop", label: "All products" },
  { href: "/custom-order", label: "Custom order" },
  { href: "/track", label: "Track order" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({
  cartCount = 0,
  brandName,
  announcement,
  whatsappNumber,
}: {
  cartCount?: number;
  brandName?: string | null;
  announcement?: string | null;
  whatsappNumber?: string | null;
}) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const displayName = brandName?.trim() || SITE_CONFIG.brandName;
  const whatsappUrl =
    buildWhatsAppUrl(
      whatsappNumber,
      "Hello, I need help with soulmade handcrafted gifts."
    ) ?? SITE_CONFIG.whatsappUrl;

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 120);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = searchValue.trim();
    if (!trimmed) {
      router.push("/shop");
      return;
    }
    router.push(`/shop?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <>
      {/* Non-sticky slim top help bar so it scrolls away and saves sticky space */}
      <div className="bg-indigo-vat px-4 py-1.5 text-center text-[0.8125rem] text-cotton-50">
        {announcement ? (
          <span className="mr-3 font-bold">{announcement}</span>
        ) : null}
        <span>Need help? </span>
        {whatsappUrl ? (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold underline underline-offset-4 hover:text-cotton-100"
          >
            WhatsApp us
          </a>
        ) : (
          <Link
            href="/contact"
            className="font-bold underline underline-offset-4 hover:text-cotton-100"
          >
            WhatsApp us
          </Link>
        )}
      </div>

      {/* Persistent sticky navigation & search header */}
      <header
        className="sticky top-0 z-40 bg-cotton-50"
        style={{ paddingTop: "env(safe-area-inset-top)" }}
      >
        {/* Main row: logo + brand + categories (desktop) + compact search (desktop) + cart + mobile menu */}
        <div
          className={`site-container flex items-center justify-between gap-2 transition-[padding] duration-150 sm:gap-4 ${
            compact ? "min-h-[56px] py-1.5" : "min-h-[64px] py-2.5"
          }`}
        >
          <Link href="/" className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-2.5">
            <BrandLogo className="h-8 w-auto max-w-[120px] shrink-0 object-contain sm:h-9" />
            <div className="min-w-0 leading-tight">
              <span className="block truncate font-display text-[1.25rem] font-semibold tracking-[-0.02em] text-ink sm:text-[1.45rem]">
                {displayName}
              </span>
              {!compact && (
                <span className="block truncate text-[0.7rem] tracking-[0.04em] text-ink-soft sm:text-[0.75rem]">
                  {SITE_CONFIG.brandSubtitle}
                </span>
              )}
            </div>
          </Link>

          {/* Horizontal primary category navigation (desktop) */}
          <nav
            aria-label="Primary categories"
            className="hidden items-center gap-4 xl:flex"
          >
            {PRIMARY_NAV_CATEGORIES.map((category) => (
              <Link
                key={category.slug}
                href={`/category/${category.slug}`}
                className="whitespace-nowrap py-2 text-[0.9rem] font-bold text-ink hover:underline underline-offset-4"
              >
                {category.name}
              </Link>
            ))}
          </nav>

          {/* Persistent desktop search bar */}
          <form
            onSubmit={handleSearchSubmit}
            role="search"
            aria-label="Header product search"
            className="hidden min-w-[200px] max-w-[300px] flex-1 items-stretch gap-1.5 lg:flex"
          >
            <label htmlFor="header-search-desktop" className="sr-only">
              Search products
            </label>
            <input
              id="header-search-desktop"
              type="search"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search gifts..."
              className="min-h-[40px] w-full rounded-[4px] border border-cotton-200 bg-cotton-100/70 px-3 text-[0.875rem] text-ink placeholder:text-ink-soft/80"
            />
            <button
              type="submit"
              className="inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-[4px] bg-indigo-vat px-3 text-[0.8125rem] font-bold text-cotton-50 hover:bg-indigo-vat-hover"
            >
              Go
            </button>
          </form>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <Link
              href="/cart"
              className="inline-flex min-h-[42px] items-center whitespace-nowrap rounded-[4px] border border-cotton-200 bg-cotton-100 px-3 text-[0.8125rem] font-bold text-ink hover:bg-cotton-200 sm:text-[0.875rem]"
            >
              Cart ({cartCount})
            </Link>

            <button
              type="button"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="inline-flex min-h-[42px] items-center whitespace-nowrap rounded-[4px] border border-cotton-200 bg-cotton-50 px-3 text-[0.8125rem] font-bold text-ink hover:bg-cotton-100 xl:hidden sm:text-[0.875rem]"
            >
              {menuOpen ? "Close" : "Menu"}
            </button>
          </div>
        </div>

        {/* Sticky compact mobile search bar (always accessible while scrolling) */}
        <div className="site-container pb-2 lg:hidden">
          <form
            onSubmit={handleSearchSubmit}
            role="search"
            aria-label="Mobile product search"
            className="flex items-stretch gap-1.5"
          >
            <label htmlFor="header-search-mobile" className="sr-only">
              Search products
            </label>
            <input
              id="header-search-mobile"
              type="search"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search bouquets, resin art, frames..."
              className="min-h-[40px] w-full rounded-[4px] border border-cotton-200 bg-cotton-100/70 px-3 text-ink placeholder:text-ink-soft/80"
            />
            <button
              type="submit"
              className="inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-[4px] bg-indigo-vat px-3.5 text-[0.8125rem] font-bold text-cotton-50 hover:bg-indigo-vat-hover"
            >
              Search
            </button>
          </form>
        </div>

        {/* Slim secondary link strip on desktop (collapses subtly when scrolled) */}
        {!compact && (
          <div className="hidden border-t border-cotton-200/70 bg-cotton-50 lg:block">
            <nav
              aria-label="Secondary navigation"
              className="site-container flex flex-wrap items-center gap-5 py-1.5 text-[0.8125rem] text-ink-soft"
            >
              {SECONDARY_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="hover:text-ink hover:underline underline-offset-4"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        )}

        {/* Quick 1-tap horizontal category strip on mobile/tablet when not compact */}
        {!compact && (
          <div className="border-t border-cotton-200/70 bg-cotton-50 xl:hidden">
            <nav
              aria-label="Mobile quick categories"
              className="no-scrollbar site-container flex items-center gap-2 overflow-x-auto py-2"
            >
              {PRIMARY_NAV_CATEGORIES.map((category) => (
                <Link
                  key={category.slug}
                  href={`/category/${category.slug}`}
                  className="inline-flex min-h-[36px] shrink-0 items-center whitespace-nowrap rounded-[4px] border border-cotton-200 bg-cotton-100 px-3 text-[0.8125rem] font-bold text-ink"
                >
                  {category.name}
                </Link>
              ))}
              <Link
                href="/shop"
                className="inline-flex min-h-[36px] shrink-0 items-center whitespace-nowrap rounded-[4px] border border-cotton-200 bg-cotton-50 px-3 text-[0.8125rem] text-ink-soft"
              >
                All
              </Link>
            </nav>
          </div>
        )}

        {/* Responsive mobile drawer */}
        {menuOpen && (
          <nav
            id="mobile-menu"
            aria-label="Mobile navigation"
            className="border-t border-cotton-200 bg-cotton-100 xl:hidden"
          >
            <div className="site-container flex flex-col py-2">
              {PRIMARY_NAV_CATEGORIES.map((category) => (
                <Link
                  key={category.slug}
                  href={`/category/${category.slug}`}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[44px] items-center border-b border-cotton-200/70 text-[0.9375rem] font-bold text-ink"
                >
                  {category.name}
                </Link>
              ))}
              {SECONDARY_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[44px] items-center border-b border-cotton-200/70 text-[0.9375rem] text-ink last:border-b-0"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </nav>
        )}

        <StitchDivider />
      </header>
    </>
  );
}
