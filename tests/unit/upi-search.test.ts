import { describe, it, expect } from "vitest";
import QRCode from "qrcode";
import {
  buildUpiPaymentUri,
  isValidUpiId,
  isValidUpiReference,
} from "../../src/lib/payments/upi";
import { isMobileUserAgent } from "../../src/lib/device";
import { expandSearchTerms } from "../../src/lib/search";
import { checkoutSchema } from "../../src/lib/validation";
import {
  formatOwnerOrderEmail,
  formatOwnerOrderWhatsAppText,
} from "../../src/lib/notifications";

describe("UPI payment helpers", () => {
  it("validates UPI IDs and UTR references", () => {
    expect(isValidUpiId("soulmade@okaxis")).toBe(true);
    expect(isValidUpiId("not-an-upi-id")).toBe(false);
    expect(isValidUpiReference("435612345678")).toBe(true);
    expect(isValidUpiReference("12")).toBe(false);
  });

  it("builds valid UPI payment URIs with exact rupee amounts", () => {
    const uri = buildUpiPaymentUri({
      upiId: "soulmade@okaxis",
      payeeName: "soulmade handcrafted gifts",
      amountPaise: 125050,
      orderNumber: "HM-2026-ABC123",
      app: "any",
    });
    expect(uri).toContain("upi://pay?");
    expect(uri).toContain("pa=soulmade%40okaxis");
    expect(uri).toContain("am=1250.50");
    expect(uri).toContain("cu=INR");
    expect(uri).toContain("tr=HM-2026-ABC123");

    const gpay = buildUpiPaymentUri({
      upiId: "soulmade@okaxis",
      payeeName: "soulmade",
      amountPaise: 50000,
      orderNumber: "HM-2026-111111",
      app: "gpay",
    });
    expect(gpay?.startsWith("upi://pay?")).toBe(true);
    expect(gpay).toContain("am=500.00");
    expect(gpay).toContain("tr=HM-2026-111111");
  });

  it("rejects invalid UPI ID when building URI", () => {
    expect(
      buildUpiPaymentUri({
        upiId: "invalid",
        payeeName: "test",
        amountPaise: 1000,
        orderNumber: "HM-2026-000001",
      })
    ).toBeNull();
  });

  it("allows only UPI and COD at checkout", () => {
    expect(
      checkoutSchema.safeParse({
        contactName: "Anita",
        contactPhone: "9876543210",
        contactEmail: "anita@example.com",
        line1: "10 Park Street",
        city: "Kolkata",
        state: "West Bengal",
        pincode: "700016",
        deliveryMethod: "courier",
        paymentMethod: "upi_manual",
        upiApp: "phonepe",
      }).success
    ).toBe(true);

    expect(
      checkoutSchema.safeParse({
        contactName: "Anita",
        contactPhone: "9876543210",
        contactEmail: "anita@example.com",
        line1: "10 Park Street",
        city: "Kolkata",
        state: "West Bengal",
        pincode: "700016",
        deliveryMethod: "courier",
        paymentMethod: "cod",
      }).success
    ).toBe(true);

    expect(
      checkoutSchema.safeParse({
        contactName: "Anita",
        contactPhone: "9876543210",
        contactEmail: "anita@example.com",
        line1: "10 Park Street",
        city: "Kolkata",
        state: "West Bengal",
        pincode: "700016",
        deliveryMethod: "courier",
        paymentMethod: "razorpay",
      }).success
    ).toBe(false);
  });
});

describe("search synonym expansion", () => {
  it("expands flower gift queries to matching bouquet and floral keywords", () => {
    const terms = expandSearchTerms("flower gift");
    expect(terms).toContain("flower");
    expect(terms).toContain("bouquet");
    expect(terms).toContain("bouquets");
    expect(terms).toContain("handmade");
  });

  it("returns empty array for blank query", () => {
    expect(expandSearchTerms("   ")).toEqual([]);
  });
});

describe("owner notification formatters", () => {
  it("formats UPI awaiting verification and COD order emails distinctly", () => {
    const base = {
      orderNumber: "HM-2026-999AAA",
      customerName: "Riya Verma",
      customerPhone: "9876543210",
      customerEmail: "riya@example.com",
      shippingAddress: {
        line1: "42 MG Road",
        city: "Jaipur",
        state: "Rajasthan",
        pincode: "302001",
        country: "India",
      },
      items: [
        {
          productName: "Tulip Bouquet",
          quantity: 2,
          unitPricePaise: 45000,
          lineTotalPaise: 90000,
        },
      ],
      totalPaise: 90000,
      paymentStatus: "unpaid",
      orderNote: "Gift wrap please",
    };

    const upiEmail = formatOwnerOrderEmail({
      ...base,
      paymentMethod: "upi_manual",
    });
    expect(upiEmail.subject).toContain("UPI awaiting verification");
    expect(upiEmail.text).toContain("Tulip Bouquet");
    expect(upiEmail.text).toContain("Gift wrap please");
    expect(upiEmail.text).toContain("42 MG Road");

    const codEmail = formatOwnerOrderEmail({
      ...base,
      paymentMethod: "cod",
    });
    expect(codEmail.subject).toContain("COD");
    expect(codEmail.text).toContain("Cash on Delivery (COD) — Unpaid");

    const wa = formatOwnerOrderWhatsAppText({
      ...base,
      paymentMethod: "upi_manual",
    });
    expect(wa).toContain("HM-2026-999AAA");
    expect(wa).toContain("UPI (Awaiting verification)");
  });
});

describe("device detection and local UPI QR generation", () => {
  it("distinguishes mobile phone UAs from desktop laptop UAs", () => {
    expect(
      isMobileUserAgent(
        "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36"
      )
    ).toBe(true);
    expect(
      isMobileUserAgent(
        "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148"
      )
    ).toBe(true);
    expect(
      isMobileUserAgent(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0 Safari/537.36"
      )
    ).toBe(false);
    expect(isMobileUserAgent(null)).toBe(false);
  });

  it("generates a local PNG data-URL QR code for a UPI payment URI", async () => {
    const uri = buildUpiPaymentUri({
      upiId: "soulmade@okaxis",
      payeeName: "soulmade handcrafted gifts",
      amountPaise: 75000,
      orderNumber: "HM-2026-QRTEST",
    });
    expect(uri).not.toBeNull();
    const dataUrl = await QRCode.toDataURL(uri!, { width: 260, margin: 2 });
    expect(dataUrl.startsWith("data:image/png;base64,")).toBe(true);
  });
});
