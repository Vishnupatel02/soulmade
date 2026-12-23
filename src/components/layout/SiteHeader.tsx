"use client";

import { useState } from "react";
import Link from "next/link";
import { SITE_CONFIG } from "@/lib/site";
import { StitchDivider } from "@/components/ui/StitchDivider";

const NAV_LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/custom-order", label: "Custom order" },
  { href: "/track", label: "Track order" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({
  cartCount = 0,
  brandName,
  announcement,
}: {
  cartCount?: number;
  brandName?: string | null;
  announcement?: string | null;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const displayName = brandName?.trim() || SITE_CONFIG.brandName;

  return (
    <header className="bg-cotton-50">
      {announcement && (
        <div className="bg-indigo-vat px-4 py-2 text-center text-[0.8125rem] font-bold text-cotton-50">
          {announcement}
        </div>
      )}

      <div className="site-container flex min-h-[72px] items-center justify-between gap-4 py-3">
        <Link
          href="/"
          className="font-display text-[1.45rem] font-semibold tracking-[-0.01em] text-ink"
        >
          {displayName}
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 md:flex"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="py-2 text-[0.9375rem] text-ink hover:underline underline-offset-4"
            >
              {link.label}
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
            className="inline-flex min-h-[44px] items-center rounded-[4px] border border-cotton-200 bg-cotton-50 px-3.5 text-[0.875rem] font-bold text-ink hover:bg-cotton-100 md:hidden"
          >
            {menuOpen ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-menu"
          aria-label="Mobile navigation"
          className="border-t border-cotton-200 bg-cotton-100 md:hidden"
        >
          <div className="site-container flex flex-col py-2">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[44px] items-center border-b border-cotton-200/70 text-[0.9375rem] font-bold text-ink last:border-b-0"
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
