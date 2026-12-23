import type { Metadata } from "next";
import { getCart } from "@/modules/cart/server";
import { getPublicSiteSettings } from "@/modules/catalog/queries";
import { getRazorpayStatus } from "@/lib/payments/razorpay";
import { LinkButton } from "@/components/ui/Button";
import { CheckoutForm } from "@/components/storefront/CheckoutForm";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const [cart, settings] = await Promise.all([
    getCart(),
    getPublicSiteSettings(),
  ]);
  const razorpayStatus = getRazorpayStatus();

  if (cart.items.length === 0) {
    return (
      <div className="site-container py-16 md:py-24">
        <div className="max-w-[54ch] space-y-4">
          <h1 className="type-h1 text-ink">Checkout</h1>
          <p className="text-ink-soft">
            Your cart is empty. Add a product before proceeding to checkout.
          </p>
          <LinkButton href="/shop" variant="primary">
            Browse shop
          </LinkButton>
        </div>
      </div>
    );
  }

  return (
    <div className="site-container py-14 md:py-20">
      <h1 className="type-h1 mb-8 text-ink">Checkout</h1>
      <CheckoutForm
        subtotalPaise={cart.subtotalPaise}
        shippingFlatPaise={settings.shippingFlatPaise}
        freeShippingThresholdPaise={settings.freeShippingThresholdPaise}
        localPickupEnabled={settings.localPickupEnabled}
        codEnabled={settings.codEnabled}
        razorpayConfigured={razorpayStatus.configured}
      />
    </div>
  );
}
