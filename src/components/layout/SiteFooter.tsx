import Link from "next/link";
import { SITE_CONFIG, CONFIRMED_CATEGORIES } from "@/lib/site";
import { StitchDivider } from "@/components/ui/StitchDivider";

export function SiteFooter() {
  return (
    <footer className="bg-indigo-vat text-cotton-50">
      <div className="site-container py-12 md:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <p className="font-display text-[1.4rem] font-semibold">
              {SITE_CONFIG.brandName}
            </p>
            <p className="max-w-[30ch] text-[0.9375rem] text-cotton-50/85">
              {SITE_CONFIG.tagline}
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-[0.8125rem] font-bold text-cotton-50">
              Categories
            </p>
            <ul className="space-y-2 text-[0.9375rem] text-cotton-50/85">
              {CONFIRMED_CATEGORIES.map((category) => (
                <li key={category.slug}>
                  <Link
                    href={`/category/${category.slug}`}
                    className="hover:text-cotton-50 hover:underline underline-offset-4"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <p className="text-[0.8125rem] font-bold text-cotton-50">Orders</p>
            <ul className="space-y-2 text-[0.9375rem] text-cotton-50/85">
              <li>
                <Link
                  href="/shop"
                  className="hover:text-cotton-50 hover:underline underline-offset-4"
                >
                  Shop the collection
                </Link>
              </li>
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
          <p>{SITE_CONFIG.brandName}</p>
          <p>Owner contact details and legal entity name will be added before launch.</p>
        </div>
      </div>
    </footer>
  );
}
