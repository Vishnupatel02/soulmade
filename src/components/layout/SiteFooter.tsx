import Link from "next/link";
import { SITE_CONFIG, PRIMARY_NAV_CATEGORIES } from "@/lib/site";
import { StitchDivider } from "@/components/ui/StitchDivider";
import { BrandLogo } from "@/components/ui/BrandLogo";

export function SiteFooter({
  brandName,
  contactEmail,
  contactPhone,
  meeshoShopUrl,
}: {
  brandName?: string | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
  meeshoShopUrl?: string | null;
}) {
  const displayName = brandName?.trim() || SITE_CONFIG.brandName;

  return (
    <footer className="bg-indigo-vat text-cotton-50">
      <div className="site-container py-14 md:py-20">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-12">
          {/* Editorial brand column */}
          <div className="space-y-4 lg:col-span-5">
            <div className="flex items-center gap-3">
              <BrandLogo className="h-10 w-auto max-w-[140px] shrink-0 object-contain" />
              <div className="leading-tight">
                <p className="font-display text-[1.5rem] font-semibold tracking-[-0.02em]">
                  {displayName}
                </p>
                <p className="text-[0.75rem] tracking-[0.04em] text-cotton-50/75">
                  {SITE_CONFIG.brandSubtitle}
                </p>
              </div>
            </div>
            <p className="max-w-[34ch] text-[0.9375rem] leading-relaxed text-cotton-50/85">
              {SITE_CONFIG.tagline}
            </p>
            <div className="space-y-1.5 pt-1 text-[0.9375rem]">
              <p>
                <a
                  href={SITE_CONFIG.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-cotton-50 underline underline-offset-4 hover:text-cotton-100"
                >
                  WhatsApp us: {SITE_CONFIG.whatsappDisplay}
                </a>
              </p>
              {contactPhone && (
                <p className="text-[0.875rem] text-cotton-50/85">{contactPhone}</p>
              )}
              {contactEmail && (
                <p className="text-[0.875rem] text-cotton-50/85">{contactEmail}</p>
              )}
            </div>
          </div>

          {/* Categories */}
          <div className="space-y-3 lg:col-span-2">
            <p className="text-[0.8125rem] font-bold text-cotton-50">
              Categories
            </p>
            <ul className="space-y-2.5 text-[0.9375rem] text-cotton-50/85">
              {PRIMARY_NAV_CATEGORIES.map((category) => (
                <li key={category.slug}>
                  <Link
                    href={`/category/${category.slug}`}
                    className="hover:text-cotton-50 hover:underline underline-offset-4"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/shop"
                  className="hover:text-cotton-50 hover:underline underline-offset-4"
                >
                  All products
                </Link>
              </li>
            </ul>
          </div>

          {/* Orders */}
          <div className="space-y-3 lg:col-span-2">
            <p className="text-[0.8125rem] font-bold text-cotton-50">Orders</p>
            <ul className="space-y-2.5 text-[0.9375rem] text-cotton-50/85">
              <li>
                <Link
                  href="/custom-order"
                  className="hover:text-cotton-50 hover:underline underline-offset-4"
                >
                  Custom order
                </Link>
              </li>
              <li>
                <Link
                  href="/track"
                  className="hover:text-cotton-50 hover:underline underline-offset-4"
                >
                  Track an order
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-cotton-50 hover:underline underline-offset-4"
                >
                  Contact
                </Link>
              </li>
              {meeshoShopUrl && (
                <li>
                  <a
                    href={meeshoShopUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-cotton-50 hover:underline underline-offset-4"
                  >
                    Shop on Meesho
                  </a>
                </li>
              )}
            </ul>
          </div>

          {/* Policies */}
          <div className="space-y-3 lg:col-span-3">
            <p className="text-[0.8125rem] font-bold text-cotton-50">
              Policies
            </p>
            <ul className="space-y-2.5 text-[0.9375rem] text-cotton-50/85">
              <li>
                <Link
                  href="/about"
                  className="hover:text-cotton-50 hover:underline underline-offset-4"
                >
                  About the craft
                </Link>
              </li>
              <li>
                <Link
                  href="/shipping"
                  className="hover:text-cotton-50 hover:underline underline-offset-4"
                >
                  Shipping and delivery
                </Link>
              </li>
              <li>
                <Link
                  href="/returns"
                  className="hover:text-cotton-50 hover:underline underline-offset-4"
                >
                  Returns and refunds
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="hover:text-cotton-50 hover:underline underline-offset-4"
                >
                  Terms of service
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="hover:text-cotton-50 hover:underline underline-offset-4"
                >
                  Privacy policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <StitchDivider tone="dark" className="my-10" />

        {/* Bottom row: Instagram icon LAST at bottom-left, brand + owner login on right */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <a
            href={SITE_CONFIG.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Follow ${SITE_CONFIG.fullBrandTitle} on Instagram (${SITE_CONFIG.instagramHandle})`}
            className="inline-flex min-h-[44px] w-fit items-center gap-2.5 text-[0.875rem] text-cotton-50/90 hover:text-cotton-50"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
            </svg>
            <span className="font-bold">{SITE_CONFIG.instagramHandle}</span>
          </a>

          <div className="flex flex-wrap items-center gap-5 text-[0.875rem] text-cotton-50/75">
            <span>{SITE_CONFIG.fullBrandTitle}</span>
            <Link
              href="/admin"
              className="hover:text-cotton-50 hover:underline underline-offset-4"
            >
              Owner login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
