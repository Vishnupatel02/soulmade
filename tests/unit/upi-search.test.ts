import { describe, it, expect } from "vitest";
import {
  buildUpiPaymentUri,
  isValidUpiId,
  isValidUpiReference,
} from "../../src/lib/payments/upi";
import { expandSearchTerms } from "../../src/lib/search";
import { checkoutSchema } from "../../src/lib/validation";

describe("UPI payment helpers", () => {
  it("validates UPI IDs and UTR references", () => {
    expect(isValidUpiId("soulmate@okaxis")).toBe(true);
    expect(isValidUpiId("not-an-upi-id")).toBe(false);
    expect(isValidUpiReference("435612345678")).toBe(true);
    expect(isValidUpiReference("12")).toBe(false);
  });

  it("builds valid UPI payment URIs with exact rupee amounts", () => {
    const uri = buildUpiPaymentUri({
      upiId: "soulmate@okaxis",
      payeeName: "soulmate handcrafted gifts",
      amountPaise: 125050,
      orderNumber: "HM-2026-ABC123",
      app: "any",
    });
    expect(uri).toContain("upi://pay?");
    expect(uri).toContain("pa=soulmate%40okaxis");
    expect(uri).toContain("am=1250.50");
    expect(uri).toContain("cu=INR");
    expect(uri).toContain("tr=HM-2026-ABC123");

    const gpay = buildUpiPaymentUri({
      upiId: "soulmate@okaxis",
      payeeName: "soulmate",
      amountPaise: 50000,
      orderNumber: "HM-2026-111111",
      app: "gpay",
    });
    expect(gpay?.startsWith("tez://upi/pay?")).toBe(true);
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
