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
      <div className="site-container py-12 md:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <BrandLogo className="h-9 w-auto max-w-[140px] shrink-0 object-contain" />
              <div className="leading-tight">
                <p className="font-display text-[1.4rem] font-semibold">
                  {displayName}
                </p>
                <p className="text-[0.75rem] tracking-[0.04em] text-cotton-50/75">
                  {SITE_CONFIG.brandSubtitle}
                </p>
              </div>
            </div>
            <p className="max-w-[30ch] text-[0.9375rem] text-cotton-50/85">
              {SITE_CONFIG.tagline}
            </p>
            {contactPhone && (
              <p className="text-[0.875rem] text-cotton-50/90">{contactPhone}</p>
            )}
            {contactEmail && (
              <p className="text-[0.875rem] text-cotton-50/90">{contactEmail}</p>
            )}
            <a
              href={SITE_CONFIG.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-[0.875rem] font-bold text-cotton-50 underline underline-offset-4 hover:text-cotton-100"
            >
              Instagram {SITE_CONFIG.instagramHandle}
            </a>
          </div>

          <div className="space-y-3">
            <p className="text-[0.8125rem] font-bold text-cotton-50">
              Categories
            </p>
            <ul className="space-y-2 text-[0.9375rem] text-cotton-50/85">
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

          <div className="space-y-3">
            <p className="text-[0.8125rem] font-bold text-cotton-50">Orders</p>
            <ul className="space-y-2 text-[0.9375rem] text-cotton-50/85">
              <li>
                <Link
                  href="/custom-order"
                  className="hover:text-cotton-50 hover:underline underline-offset-4"
                >
                  Custom order request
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

          <div className="space-y-3">
            <p className="text-[0.8125rem] font-bold text-cotton-50">
              Policies
            </p>
            <ul className="space-y-2 text-[0.9375rem] text-cotton-50/85">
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

        <StitchDivider tone="dark" className="my-8" />

        <div className="flex flex-col gap-2 text-[0.875rem] text-cotton-50/75 sm:flex-row sm:items-center sm:justify-between">
          <p>{SITE_CONFIG.fullBrandTitle}</p>
          <p>
            <Link
              href="/admin"
              className="hover:text-cotton-50 hover:underline underline-offset-4"
            >
              Owner login
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
