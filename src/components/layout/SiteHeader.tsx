"use client";

import { useState } from "react";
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
  const [searchValue, setSearchValue] = useState("");
  const displayName = brandName?.trim() || SITE_CONFIG.brandName;
  const whatsappUrl =
    buildWhatsAppUrl(
      whatsappNumber,
      "Hello, I need help with soulmade handcrafted gifts."
    ) ?? SITE_CONFIG.whatsappUrl;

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
      {/* Non-sticky slim top help bar */}
      <div className="bg-indigo-vat px-4 py-1.5 text-center text-[0.8125rem] text-cotton-50">
        {announcement ? (
          <span className="mr-3 font-bold">{announcement}</span>
        ) : null}
        <span>Need help? </span>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold underline underline-offset-4 hover:text-cotton-100"
        >
          WhatsApp us
        </a>
      </div>

      {/*
        Fixed-height sticky header (zero SSR/hydration conditional unmounting,
        zero scroll-triggered layout jump/flicker on mobile refresh).
      */}
      <header
        className="sticky top-0 z-40 bg-cotton-50"
        style={{ paddingTop: "env(safe-area-inset-top)" }}
      >
        <div className="site-container flex min-h-[56px] items-center justify-between gap-2 py-2 sm:gap-4">
          <Link
            href="/"
            className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-2.5"
          >
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-cotton-200 bg-cotton-100 sm:h-10 sm:w-10">
              <BrandLogo
                eager
                sizes="48px"
                className="h-full w-full object-cover object-center"
              />
            </span>
            <div className="min-w-0 leading-tight">
              <span className="block truncate font-brand text-[1.45rem] font-semibold tracking-[0.02em] text-ink sm:text-[1.7rem]">
                {displayName}
              </span>
              <span className="block truncate font-brand text-[0.78rem] font-medium tracking-[0.07em] text-ink-soft sm:text-[0.85rem]">
                {SITE_CONFIG.brandSubtitle}
              </span>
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

          {/* Cart pinned far right with shopping cart icon */}
          <Link
            href="/cart"
            aria-label={`Shopping cart, ${cartCount} items`}
            className="ml-auto inline-flex min-h-[42px] shrink-0 items-center gap-2 whitespace-nowrap rounded-[4px] border border-cotton-200 bg-cotton-100 px-3 text-[0.8125rem] font-bold text-ink hover:bg-cotton-200 sm:text-[0.875rem] lg:ml-0"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            <span className="tabular-nums">Cart ({cartCount})</span>
          </Link>
        </div>

        {/* Always-sticky compact mobile search bar */}
        <div className="site-container pb-1.5 lg:hidden">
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
              className="min-h-[38px] w-full rounded-[4px] border border-cotton-200 bg-cotton-100/70 px-3 text-ink placeholder:text-ink-soft/80"
            />
            <button
              type="submit"
              className="inline-flex min-h-[38px] shrink-0 items-center justify-center rounded-[4px] bg-indigo-vat px-3.5 text-[0.8125rem] font-bold text-cotton-50 hover:bg-indigo-vat-hover"
            >
              Search
            </button>
          </form>
        </div>

        {/* Always-sticky mobile/tablet horizontal category & nav bar */}
        <div className="border-t border-cotton-200/70 bg-cotton-50 xl:hidden">
          <nav
            aria-label="Quick categories and links"
            className="no-scrollbar site-container flex items-center gap-2 overflow-x-auto py-1.5"
          >
            {PRIMARY_NAV_CATEGORIES.map((category) => (
              <Link
                key={category.slug}
                href={`/category/${category.slug}`}
                className="inline-flex min-h-[34px] shrink-0 items-center whitespace-nowrap rounded-[4px] border border-cotton-200 bg-cotton-100 px-3 text-[0.8125rem] font-bold text-ink"
              >
                {category.name}
              </Link>
            ))}
            {SECONDARY_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="inline-flex min-h-[34px] shrink-0 items-center whitespace-nowrap rounded-[4px] border border-cotton-200 bg-cotton-50 px-3 text-[0.8125rem] text-ink-soft"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Always-present slim secondary link strip on desktop (centered, zero scroll jump) */}
        <div className="hidden border-t border-cotton-200/70 bg-cotton-50 lg:block">
          <nav
            aria-label="Secondary navigation"
            className="site-container flex flex-wrap items-center justify-center gap-5 py-1.5 text-[0.8125rem] text-ink-soft"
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

        <StitchDivider />
      </header>
    </>
  );
}
