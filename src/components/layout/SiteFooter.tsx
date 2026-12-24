import Link from "next/link";
import { SITE_CONFIG, PRIMARY_NAV_CATEGORIES } from "@/lib/site";
import { BrandLogo } from "@/components/ui/BrandLogo";

const EXTRA_FOOTER_CATEGORIES = [
  { name: "Keychains", slug: "keychains" },
  { name: "Other", slug: "other" },
] as const;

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
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-cotton-50">
                <BrandLogo
                  sizes="48px"
                  className="h-full w-full object-cover object-center"
                />
              </span>
              <div className="leading-tight">
                <p className="font-brand text-[1.7rem] font-semibold tracking-[0.02em]">
                  {displayName}
                </p>
                <p className="font-brand text-[0.85rem] font-medium tracking-[0.07em] text-cotton-50/80">
                  {SITE_CONFIG.brandSubtitle}
                </p>
              </div>
            </div>
            <p className="max-w-[34ch] text-[0.9375rem] leading-relaxed text-cotton-50/85">
              {SITE_CONFIG.tagline}
            </p>
            <div className="space-y-2 pt-1 text-[0.9375rem]">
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
              <p>
                <a
                  href={SITE_CONFIG.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Follow ${SITE_CONFIG.fullBrandTitle} on Instagram (${SITE_CONFIG.instagramHandle})`}
                  className="inline-flex items-center gap-2 text-[0.9375rem] text-cotton-50/90 hover:text-cotton-50 hover:underline underline-offset-4"
                >
                  <svg
                    width="18"
                    height="18"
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
              {EXTRA_FOOTER_CATEGORIES.map((category) => (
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

        {/* Bottom brand mark (no dotted divider lines, no public Owner login link) */}
        <div className="mt-10 text-[0.875rem] text-cotton-50/75">
          {SITE_CONFIG.fullBrandTitle}
        </div>
      </div>
    </footer>
  );
}
