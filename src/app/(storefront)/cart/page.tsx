import type { Metadata } from "next";
import { LinkButton } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Cart" };

export default function CartPage() {
  return (
    <div className="site-container py-16 md:py-24">
      <div className="max-w-[56ch] space-y-5">
        <h1 className="type-h1 text-ink">Your cart</h1>
        <p className="text-ink-soft">
          Your cart is currently empty. Browse the categories to add a handmade
          piece once products are published, or ask for a custom order.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <LinkButton href="/shop" variant="primary">
            Browse shop
          </LinkButton>
          <LinkButton href="/custom-order" variant="secondary">
            Request a custom piece
          </LinkButton>
        </div>
      </div>
    </div>
  );
}
