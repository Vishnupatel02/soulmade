import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import QRCode from "qrcode";
import { getDb } from "@/db/client";
import { orders, paymentAttempts } from "@/db/schema";
import { getPublicSiteSettings } from "@/modules/catalog/queries";
import { buildUpiPaymentUri, type UpiAppId } from "@/lib/payments/upi";
import { isMobileUserAgent } from "@/lib/device";
import { hasDatabaseUrl } from "@/lib/env";
import { formatPaise } from "@/lib/money";
import { Price } from "@/components/ui/Price";
import { StatusPill } from "@/components/ui/StatusPill";
import { UpiPaymentPanel } from "@/components/storefront/UpiPaymentPanel";

export const metadata: Metadata = { title: "Complete UPI payment" };

async function loadPaymentAttempt(ref: string) {
  const db = getDb();
  const [attempt] = await db
    .select()
    .from(paymentAttempts)
    .where(eq(paymentAttempts.attemptReference, ref))
    .limit(1);
  if (!attempt) return null;

  const isExpired =
    attempt.status === "expired" ||
    attempt.status === "rejected" ||
    (attempt.status === "pending_verification" &&
      attempt.expiresAt.getTime() < Date.now());

  let confirmedOrderNumber: string | null = null;
  if (attempt.status === "confirmed" && attempt.orderId) {
    const [order] = await db
      .select({ orderNumber: orders.orderNumber })
      .from(orders)
      .where(eq(orders.id, attempt.orderId))
      .limit(1);
    confirmedOrderNumber = order?.orderNumber ?? null;
  }

  return { attempt, isExpired, confirmedOrderNumber };
}

export default async function PaymentAttemptPage({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  const { reference } = await params;
  const ref = decodeURIComponent(reference).toUpperCase();

  const [settings, hdrs] = await Promise.all([
    getPublicSiteSettings(),
    headers(),
  ]);

  if (!hasDatabaseUrl()) {
    notFound();
  }

  const loaded = await loadPaymentAttempt(ref);
  if (!loaded) notFound();

  const { attempt, isExpired, confirmedOrderNumber } = loaded;

  if (confirmedOrderNumber) {
    redirect(`/order/${encodeURIComponent(confirmedOrderNumber)}/confirmation`);
  }

  const initialIsMobile =
    hdrs.get("sec-ch-ua-mobile") === "?1" ||
    isMobileUserAgent(hdrs.get("user-agent"));

  const appId = (attempt.upiApp || "gpay") as UpiAppId;
  const payeeName =
    settings.upiPayeeName?.trim() ||
    settings.storeName?.trim() ||
    "soulmade handcrafted gifts";

  const upiUri =
    !isExpired && settings.upiId
      ? buildUpiPaymentUri({
          upiId: settings.upiId,
          payeeName,
          amountPaise: attempt.totalPaise,
          orderNumber: attempt.attemptReference,
          app: appId,
        })
      : null;

  const qrDataUrl = upiUri
    ? await QRCode.toDataURL(upiUri, {
        width: 260,
        margin: 2,
        errorCorrectionLevel: "M",
        color: { dark: "#1e2a26", light: "#f3efe4" },
      })
    : null;

  return (
    <div className="site-container py-14 md:py-20">
      <div className="max-w-[68ch] space-y-6 border border-cotton-200 bg-cotton-100 p-6 md:p-8">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="type-h1 text-ink">
              {isExpired ? "Payment attempt expired" : "Complete UPI payment"}
            </h1>
            <StatusPill
              label={isExpired ? "Expired" : "Awaiting payment"}
              tone={isExpired ? "danger" : "warn"}
            />
          </div>
          <p className="text-[0.9375rem] text-ink-soft">
            {isExpired
              ? "This payment attempt is no longer active. Please start checkout again to place an order."
              : "Your order will be confirmed only after the owner verifies your payment."}
          </p>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4 border border-dashed border-cotton-200 bg-cotton-50 p-4">
          <div>
            <p className="text-[0.8125rem] font-bold text-ink-soft">
              Payment reference
            </p>
            <p className="tabular-nums mt-1 font-display text-[1.5rem] font-semibold text-ink">
              {attempt.attemptReference}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[0.8125rem] font-bold text-ink-soft">
              Total amount
            </p>
            <Price
              paise={attempt.totalPaise}
              className="font-sans text-[2.25rem] font-bold leading-tight text-ink sm:text-[2.75rem]"
            />
          </div>
        </div>

        {!isExpired && (
          <UpiPaymentPanel
            orderNumber={attempt.attemptReference}
            amountFormatted={formatPaise(attempt.totalPaise)}
            upiId={settings.upiId}
            upiUri={upiUri}
            qrDataUrl={qrDataUrl}
            initialIsMobile={initialIsMobile}
            initialUpiApp={appId}
            paymentStatus="unpaid"
          />
        )}
      </div>
    </div>
  );
}
