import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { LinkButton } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main-content" className="site-container flex-1 py-20">
        <div className="max-w-[52ch] space-y-5">
          <h1 className="type-h1 text-ink">Page not found</h1>
          <p className="text-ink-soft">
            The page you tried to open does not exist or may have moved. You can
            return to the homepage or browse the product categories.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <LinkButton href="/" variant="primary">
              Back to home
            </LinkButton>
            <Link
              href="/shop"
              className="inline-flex min-h-[44px] items-center px-3 text-[0.9375rem] font-bold text-indigo-vat underline underline-offset-4"
            >
              Browse shop
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
