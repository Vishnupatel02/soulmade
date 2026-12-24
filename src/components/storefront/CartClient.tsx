"use client";

import { useState } from "react";
import Link from "next/link";
import { Price } from "@/components/ui/Price";
import { LinkButton } from "@/components/ui/Button";
import { StitchDivider } from "@/components/ui/StitchDivider";
import { updateCartItemQtyAction, type CartView } from "@/modules/cart/server";

export function CartClient({ initialCart }: { initialCart: CartView }) {
  const [cart, setCart] = useState(initialCart);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function getItemMax(item: CartView["items"][number]) {
    if (item.availability === "in_stock" && item.stockQuantity > 0) {
      return Math.max(1, Math.min(item.maxPerOrder, item.stockQuantity));
    }
    return Math.max(1, item.maxPerOrder);
  }

  async function changeQty(itemId: string, rawNextQty: number) {
    const item = cart.items.find((i) => i.id === itemId);
    if (!item) return;

    const nextQty = Math.floor(rawNextQty);
    if (nextQty > 0) {
      const maxAllowed = getItemMax(item);
      if (nextQty > maxAllowed) {
        setError(
          item.availability === "in_stock" && item.stockQuantity > 0 && item.stockQuantity <= item.maxPerOrder
            ? `Only ${item.stockQuantity} left in stock for "${item.productName}".`
            : `Maximum ${item.maxPerOrder} per order for "${item.productName}".`
        );
        return;
      }
    }

    setBusyId(itemId);
    setError(null);
    try {
      const res = await updateCartItemQtyAction(itemId, nextQty);
      if (!res.ok) {
        setError(res.error ?? "Could not update quantity. Please try again.");
        return;
      }

      setCart((prev) => {
        const items =
          nextQty <= 0
            ? prev.items.filter((i) => i.id !== itemId)
            : prev.items.map((i) =>
                i.id === itemId
                  ? {
                      ...i,
                      quantity: nextQty,
                      lineTotalPaise: i.unitPricePaise * nextQty,
                    }
                  : i
              );
        return {
          items,
          itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
          subtotalPaise: items.reduce((sum, i) => sum + i.lineTotalPaise, 0),
        };
      });
    } catch {
      setError("Could not update quantity. Please try again.");
    } finally {
      setBusyId(null);
    }
  }

  if (cart.items.length === 0) {
    return (
      <div className="max-w-[56ch] space-y-5 border border-dashed border-cotton-200 bg-cotton-100 p-6">
        <p className="text-ink-soft">
          Your cart is currently empty. Browse the categories to add a handmade
          piece, or submit a custom order request.
        </p>
        <div className="flex flex-wrap gap-3">
          <LinkButton href="/shop" variant="primary">
            Browse shop
          </LinkButton>
          <LinkButton href="/custom-order" variant="secondary">
            Request a custom piece
          </LinkButton>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-8">
        {error && (
          <p
            role="alert"
            className="border border-madder/40 bg-cotton-100 p-3 text-[0.875rem] text-madder"
          >
            {error}
          </p>
        )}
        {cart.items.map((item) => {
          const itemMax = getItemMax(item);
          return (
          <div
            key={item.id}
            className="flex flex-col gap-4 border border-cotton-200 bg-cotton-100 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-4">
              <div className="h-24 w-20 shrink-0 overflow-hidden rounded-[2px] bg-cotton-50">
                {item.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.imageUrl}
                    alt={item.productName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[0.75rem] text-ink-soft">
                    No photo
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <Link
                  href={`/product/${item.productSlug}`}
                  className="font-bold text-ink hover:underline underline-offset-4"
                >
                  {item.productName}
                </Link>
                {item.selectedOptions.length > 0 && (
                  <p className="text-[0.875rem] text-ink-soft">
                    {item.selectedOptions
                      .map((o) => `${o.optionName}: ${o.valueLabel}`)
                      .join(", ")}
                  </p>
                )}
                <p className="text-[0.875rem] text-ink-soft">
                  Unit price: <Price paise={item.unitPricePaise} />
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-6 sm:justify-end">
              <div className="inline-flex items-center rounded-[2px] border border-cotton-200 bg-cotton-50">
                <button
                  type="button"
                  disabled={busyId === item.id || item.quantity <= 1}
                  onClick={() => changeQty(item.id, item.quantity - 1)}
                  aria-label={`Decrease quantity of ${item.productName}`}
                  className="min-h-[44px] min-w-[44px] text-[1.125rem] font-bold text-ink hover:bg-cotton-100 disabled:opacity-40"
                >
                  -
                </button>
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={itemMax}
                  disabled={busyId === item.id}
                  aria-label={`Quantity of ${item.productName}`}
                  value={item.quantity}
                  onChange={(e) => {
                    const parsed = parseInt(e.target.value, 10);
                    if (!Number.isNaN(parsed) && parsed >= 1) {
                      void changeQty(item.id, parsed);
                    }
                  }}
                  className="tabular-nums min-h-[44px] w-[48px] border-x border-cotton-200 bg-cotton-50 text-center text-[0.9375rem] font-bold text-ink [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
                <button
                  type="button"
                  disabled={busyId === item.id || item.quantity >= itemMax}
                  onClick={() => changeQty(item.id, item.quantity + 1)}
                  aria-label={`Increase quantity of ${item.productName}`}
                  className="min-h-[44px] min-w-[44px] text-[1.125rem] font-bold text-ink hover:bg-cotton-100 disabled:opacity-40"
                >
                  +
                </button>
              </div>

              <div className="min-w-[80px] text-right font-bold">
                <Price paise={item.lineTotalPaise} />
              </div>

              <button
                type="button"
                disabled={busyId === item.id}
                onClick={() => changeQty(item.id, 0)}
                className="text-[0.8125rem] font-bold text-madder underline underline-offset-4"
              >
                Remove
              </button>
            </div>
          </div>
          );
        })}
      </div>

      <aside className="lg:col-span-4">
        <div className="border border-cotton-200 bg-cotton-100 p-6 space-y-4">
          <h2 className="type-h3 text-ink">Order summary</h2>
          <div className="flex justify-between text-[0.9375rem]">
            <span className="text-ink-soft">Subtotal ({cart.itemCount} items)</span>
            <Price paise={cart.subtotalPaise} className="font-bold" />
          </div>
          <p className="text-[0.8125rem] text-ink-soft">
            Shipping is calculated at checkout from live store settings.
          </p>
          <StitchDivider />
          <LinkButton href="/checkout" variant="primary" className="w-full">
            Proceed to checkout
          </LinkButton>
        </div>
      </aside>
    </div>
  );
}
