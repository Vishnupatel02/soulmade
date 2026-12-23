"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { TextArea, TextField } from "@/components/ui/FormFields";
import { Price } from "@/components/ui/Price";
import { StitchDivider } from "@/components/ui/StitchDivider";
import { placeOrderAction } from "@/modules/orders/server";

export function CheckoutForm({
  subtotalPaise,
  shippingFlatPaise,
  freeShippingThresholdPaise,
  localPickupEnabled,
  codEnabled,
  razorpayConfigured,
}: {
  subtotalPaise: number;
  shippingFlatPaise: number;
  freeShippingThresholdPaise: number | null;
  localPickupEnabled: boolean;
  codEnabled: boolean;
  razorpayConfigured: boolean;
}) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");
  const [orderNote, setOrderNote] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState<"courier" | "local_pickup">("courier");
  const [paymentMethod, setPaymentMethod] = useState<"upi_manual" | "razorpay" | "cod">(
    razorpayConfigured ? "razorpay" : "upi_manual"
  );

  const shippingPaise =
    deliveryMethod === "local_pickup"
      ? 0
      : freeShippingThresholdPaise !== null && subtotalPaise >= freeShippingThresholdPaise
        ? 0
        : shippingFlatPaise;
  const totalPaise = subtotalPaise + shippingPaise;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const res = await placeOrderAction({
      contactName,
      contactPhone,
      contactEmail,
      line1,
      line2,
      city,
      state,
      pincode,
      country: "India",
      orderNote,
      deliveryMethod,
      paymentMethod,
    });
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    router.push(`/order/${encodeURIComponent(res.orderNumber)}/confirmation`);
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-10 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-8">
        {error && (
          <p
            role="alert"
            className="border border-madder/40 bg-cotton-100 p-4 text-[0.9375rem] text-madder"
          >
            {error}
          </p>
        )}

        <section className="space-y-4">
          <h2 className="type-h3 text-ink">Contact details</h2>
          <TextField
            id="co-name"
            label="Full name"
            required
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField
              id="co-phone"
              label="Phone or WhatsApp number"
              type="tel"
              required
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
            />
            <TextField
              id="co-email"
              label="Email (optional, for receipts)"
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
            />
          </div>
        </section>

        <StitchDivider />

        <section className="space-y-4">
          <h2 className="type-h3 text-ink">Delivery address</h2>
          <TextField
            id="co-line1"
            label="Address line 1"
            required
            value={line1}
            onChange={(e) => setLine1(e.target.value)}
          />
          <TextField
            id="co-line2"
            label="Apartment, landmark (optional)"
            value={line2}
            onChange={(e) => setLine2(e.target.value)}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <TextField
              id="co-city"
              label="City"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
            <TextField
              id="co-state"
              label="State"
              required
              value={state}
              onChange={(e) => setState(e.target.value)}
            />
            <TextField
              id="co-pincode"
              label="Pincode"
              required
              inputMode="numeric"
              maxLength={6}
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
            />
          </div>
          <TextArea
            id="co-note"
            label="Order note or colour preference (optional)"
            rows={3}
            value={orderNote}
            onChange={(e) => setOrderNote(e.target.value)}
          />
        </section>

        <StitchDivider />

        <section className="space-y-4">
          <h2 className="type-h3 text-ink">Delivery method</h2>
          <div className="flex flex-wrap gap-3">
            <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[2px] border border-cotton-200 bg-cotton-100 px-4">
              <input
                type="radio"
                name="deliveryMethod"
                value="courier"
                checked={deliveryMethod === "courier"}
                onChange={() => setDeliveryMethod("courier")}
              />
              <span className="text-[0.9375rem] font-bold">Courier delivery</span>
            </label>
            {localPickupEnabled && (
              <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[2px] border border-cotton-200 bg-cotton-100 px-4">
                <input
                  type="radio"
                  name="deliveryMethod"
                  value="local_pickup"
                  checked={deliveryMethod === "local_pickup"}
                  onChange={() => setDeliveryMethod("local_pickup")}
                />
                <span className="text-[0.9375rem] font-bold">Local pickup</span>
              </label>
            )}
          </div>
        </section>

        <StitchDivider />

        <section className="space-y-4">
          <h2 className="type-h3 text-ink">Payment choice</h2>
          <div className="space-y-3">
            <label className="flex cursor-pointer items-start gap-3 border border-cotton-200 bg-cotton-100 p-4">
              <input
                type="radio"
                name="paymentMethod"
                value="upi_manual"
                checked={paymentMethod === "upi_manual"}
                onChange={() => setPaymentMethod("upi_manual")}
                className="mt-1"
              />
              <div>
                <p className="font-bold text-ink">
                  Manual UPI confirmation (default before gateway activation)
                </p>
                <p className="text-[0.875rem] text-ink-soft">
                  Place your order now as awaiting payment. The seller confirms
                  availability and shares payment instructions directly, then
                  marks the order paid.
                </p>
              </div>
            </label>

            {razorpayConfigured ? (
              <label className="flex cursor-pointer items-start gap-3 border border-cotton-200 bg-cotton-100 p-4">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="razorpay"
                  checked={paymentMethod === "razorpay"}
                  onChange={() => setPaymentMethod("razorpay")}
                  className="mt-1"
                />
                <div>
                  <p className="font-bold text-ink">
                    Pay online via Razorpay (UPI, cards, net banking)
                  </p>
                  <p className="text-[0.875rem] text-ink-soft">
                    Hosted secure checkout. No card details are stored on this
                    website.
                  </p>
                </div>
              </label>
            ) : (
              <div className="border border-dashed border-cotton-200 bg-cotton-50 p-4 text-[0.875rem] text-ink-soft">
                Online card/UPI gateway (Razorpay) is implemented in code but
                disabled for live transactions until merchant credentials and
                KYC are configured in environment variables.
              </div>
            )}

            {codEnabled && (
              <label className="flex cursor-pointer items-start gap-3 border border-cotton-200 bg-cotton-100 p-4">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  onChange={() => setPaymentMethod("cod")}
                  className="mt-1"
                />
                <div>
                  <p className="font-bold text-ink">Cash on delivery</p>
                  <p className="text-[0.875rem] text-ink-soft">
                    Confirmed by the seller before dispatch.
                  </p>
                </div>
              </label>
            )}
          </div>
        </section>
      </div>

      <aside className="lg:col-span-4">
        <div className="space-y-4 border border-cotton-200 bg-cotton-100 p-6">
          <h2 className="type-h3 text-ink">Summary</h2>
          <div className="space-y-2 text-[0.9375rem]">
            <div className="flex justify-between">
              <span className="text-ink-soft">Subtotal</span>
              <Price paise={subtotalPaise} />
            </div>
            <div className="flex justify-between">
              <span className="text-ink-soft">Shipping</span>
              <Price paise={shippingPaise} />
            </div>
          </div>
          <StitchDivider />
          <div className="flex justify-between text-[1.0625rem] font-bold">
            <span>Total</span>
            <Price paise={totalPaise} />
          </div>
          <Button type="submit" variant="primary" isLoading={submitting} className="w-full">
            Place order
          </Button>
        </div>
      </aside>
    </form>
  );
}
