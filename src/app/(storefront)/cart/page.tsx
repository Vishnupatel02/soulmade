import type { Metadata } from "next";
import { getCart } from "@/modules/cart/server";
import { CartClient } from "@/components/storefront/CartClient";

export const metadata: Metadata = { title: "Cart" };

export default async function CartPage() {
  const cart = await getCart();
  return (
    <div className="site-container py-14 md:py-20">
      <h1 className="type-h1 mb-8 text-ink">Your cart</h1>
      <CartClient initialCart={cart} />
    </div>
  );
}
