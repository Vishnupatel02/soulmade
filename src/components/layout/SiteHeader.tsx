"use client";

import { useState } from "react";
import Link from "next/link";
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
  const [menuOpen, setMenuOpen] = useState(false);
  const displayName = brandName?.trim() || SITE_CONFIG.brandName;
  const whatsappUrl = buildWhatsAppUrl(
    whatsappNumber,
    "Hello, I need help with soulmate handcrafted gifts."
  );

  return (
    <header className="bg-cotton-50">
      {/* Slim top help bar */}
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

      {/* Main brand & utility row */}
      <div className="site-container flex min-h-[72px] items-center justify-between gap-4 py-3">
        <Link href="/" className="flex items-center gap-3">
          <BrandLogo className="h-9 w-9 shrink-0 object-contain" />
          <div className="leading-tight">
            <span className="block font-display text-[1.5rem] font-semibold tracking-[-0.02em] text-ink">
              {displayName}
            </span>
            <span className="block text-[0.75rem] tracking-[0.04em] text-ink-soft">
              {SITE_CONFIG.brandSubtitle}
            </span>
          </div>
        </Link>

        {/* Horizontal primary category navigation (desktop) */}
        <nav
          aria-label="Primary categories"
          className="hidden items-center gap-6 lg:flex"
        >
          {PRIMARY_NAV_CATEGORIES.map((category) => (
            <Link
              key={category.slug}
              href={`/category/${category.slug}`}
              className="py-2 text-[0.9375rem] font-bold text-ink hover:underline underline-offset-4"
            >
              {category.name}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/cart"
            className="inline-flex min-h-[44px] items-center rounded-[4px] border border-cotton-200 bg-cotton-100 px-3.5 text-[0.875rem] font-bold text-ink hover:bg-cotton-200"
          >
            Cart ({cartCount})
          </Link>

          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex min-h-[44px] items-center rounded-[4px] border border-cotton-200 bg-cotton-50 px-3.5 text-[0.875rem] font-bold text-ink hover:bg-cotton-100 lg:hidden"
          >
            {menuOpen ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      {/* Slim secondary link strip on desktop */}
      <div className="hidden border-t border-cotton-200/70 bg-cotton-50 lg:block">
        <nav
          aria-label="Secondary navigation"
          className="site-container flex items-center gap-6 py-2 text-[0.8125rem] text-ink-soft"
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

      {/* Responsive mobile drawer */}
      {menuOpen && (
        <nav
          id="mobile-menu"
          aria-label="Mobile navigation"
          className="border-t border-cotton-200 bg-cotton-100 lg:hidden"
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
  );
}
