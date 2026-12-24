import crypto from "node:crypto";
import { describe, it, expect } from "vitest";
import {
  hashPassword,
  verifyPassword,
  generateOpaqueToken,
  hashToken,
  generateReference,
} from "../../src/lib/security";
import {
  isSafeHttpsUrl,
  buildWhatsAppUrl,
  canShowBuyOnMeesho,
  productEnquirySchema,
  checkoutSchema,
  customRequestSchema,
} from "../../src/lib/validation";
import {
  verifyRazorpayPaymentSignature,
  verifyRazorpayWebhookSignature,
} from "../../src/lib/payments/razorpay";
import { canTransitionOrderStatus } from "../../src/modules/orders/state";
import { checkRateLimit } from "../../src/lib/rate-limit";
import { resolveProductImageUrl } from "../../src/lib/images";

describe("security helpers", () => {
  it("hashes and verifies passwords with scrypt in constant time", () => {
    const hash = hashPassword("CrochetStore#2026");
    expect(hash.startsWith("scrypt$")).toBe(true);
    expect(verifyPassword("CrochetStore#2026", hash)).toBe(true);
    expect(verifyPassword("WrongPassword", hash)).toBe(false);
  });

  it("generates unique opaque tokens and deterministic sha256 hashes", () => {
    const t1 = generateOpaqueToken();
    const t2 = generateOpaqueToken();
    expect(t1).not.toBe(t2);
    expect(hashToken(t1)).toBe(hashToken(t1));
    expect(hashToken(t1)).not.toBe(hashToken(t2));
  });

  it("generates prefixed references", () => {
    expect(generateReference("HM")).toMatch(/^HM-\d{4}-[0-9A-F]{6}$/);
    expect(generateReference("EN")).toMatch(/^EN-\d{4}-[0-9A-F]{6}$/);
    expect(generateReference("CR")).toMatch(/^CR-\d{4}-[0-9A-F]{6}$/);
  });
});

describe("validation and safe Meesho / WhatsApp URLs", () => {
  it("allows only safe https URLs", () => {
    expect(isSafeHttpsUrl("https://www.meesho.com/example-product/p/123")).toBe(true);
    expect(isSafeHttpsUrl("http://www.meesho.com/insecure")).toBe(false);
    expect(isSafeHttpsUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeHttpsUrl("data:text/html,hi")).toBe(false);
  });

  it("gates Buy on Meesho strictly on enabled, listed, and valid https URL", () => {
    expect(
      canShowBuyOnMeesho({
        meeshoEnabled: true,
        meeshoStatus: "listed",
        meeshoUrl: "https://www.meesho.com/crochet-bouquet/p/123",
      })
    ).toBe(true);
    expect(
      canShowBuyOnMeesho({
        meeshoEnabled: false,
        meeshoStatus: "listed",
        meeshoUrl: "https://www.meesho.com/crochet-bouquet/p/123",
      })
    ).toBe(false);
    expect(
      canShowBuyOnMeesho({
        meeshoEnabled: true,
        meeshoStatus: "out_of_stock",
        meeshoUrl: "https://www.meesho.com/crochet-bouquet/p/123",
      })
    ).toBe(false);
    expect(
      canShowBuyOnMeesho({
        meeshoEnabled: true,
        meeshoStatus: "listed",
        meeshoUrl: "",
      })
    ).toBe(false);
    expect(
      canShowBuyOnMeesho({
        meeshoEnabled: true,
        meeshoStatus: "listed",
        meeshoUrl: "javascript:alert(1)",
      })
    ).toBe(false);
  });

  it("builds WhatsApp links only when a real number is provided", () => {
    expect(buildWhatsAppUrl(null, "Hello")).toBeNull();
    expect(buildWhatsAppUrl("12345", "Hello")).toBeNull();
    expect(buildWhatsAppUrl("9876543210", "Hello")).toBe(
      "https://wa.me/919876543210?text=Hello"
    );
  });

  it("validates product enquiry payloads", () => {
    const valid = productEnquirySchema.safeParse({
      productName: "Tulip Bouquet",
      customerName: "Anita",
      contactPhone: "+91 98765 43210",
      topic: "colours",
      message: "Can I get this in peach and cream?",
    });
    expect(valid.success).toBe(true);

    const invalid = productEnquirySchema.safeParse({
      productName: "Tulip Bouquet",
      customerName: "A",
      contactPhone: "123",
      topic: "colours",
      message: "Hi",
    });
    expect(invalid.success).toBe(false);
  });

  it("validates checkout pincode, fields, and mandatory email for UPI and COD", () => {
    const okUpi = checkoutSchema.safeParse({
      contactName: "Priya Sharma",
      contactPhone: "9876543210",
      contactEmail: "priya@example.com",
      line1: "12 MG Road",
      city: "Pune",
      state: "Maharashtra",
      pincode: "411001",
      deliveryMethod: "courier",
      paymentMethod: "upi_manual",
    });
    expect(okUpi.success).toBe(true);

    const missingEmailCod = checkoutSchema.safeParse({
      contactName: "Priya Sharma",
      contactPhone: "9876543210",
      contactEmail: "",
      line1: "12 MG Road",
      city: "Pune",
      state: "Maharashtra",
      pincode: "411001",
      deliveryMethod: "courier",
      paymentMethod: "cod",
    });
    expect(missingEmailCod.success).toBe(false);

    const invalidEmailUpi = checkoutSchema.safeParse({
      contactName: "Priya Sharma",
      contactPhone: "9876543210",
      contactEmail: "not-an-email",
      line1: "12 MG Road",
      city: "Pune",
      state: "Maharashtra",
      pincode: "411001",
      deliveryMethod: "courier",
      paymentMethod: "upi_manual",
    });
    expect(invalidEmailUpi.success).toBe(false);
  });

  it("requires valid email on custom orders and accepts safe reference images", () => {
    const missing = customRequestSchema.safeParse({
      name: "Anita",
      phone: "9876543210",
      email: "",
      itemType: "Bouquets",
      description: "A lavender crochet bouquet for a birthday.",
    });
    expect(missing.success).toBe(false);

    const valid = customRequestSchema.safeParse({
      name: "Anita",
      phone: "9876543210",
      email: "anita@example.com",
      itemType: "Bouquets",
      description: "A lavender crochet bouquet for a birthday.",
      referenceImagePublicIds: ["local-private:123456-abcdef.jpg"],
    });
    expect(valid.success).toBe(true);

    const badRef = customRequestSchema.safeParse({
      name: "Anita",
      phone: "9876543210",
      email: "anita@example.com",
      itemType: "Bouquets",
      description: "A lavender crochet bouquet for a birthday.",
      referenceImagePublicIds: ["https://evil.example.com/steal.png"],
    });
    expect(badRef.success).toBe(false);
  });
});

describe("Razorpay signature verification", () => {
  it("verifies valid checkout payment signatures and rejects tampering", () => {
    const secret = "test_secret_123";
    const orderId = "order_ABC123";
    const paymentId = "pay_XYZ789";
    const sig = crypto
      .createHmac("sha256", secret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    expect(
      verifyRazorpayPaymentSignature({
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: sig,
        secret,
      })
    ).toBe(true);

    expect(
      verifyRazorpayPaymentSignature({
        razorpayOrderId: orderId,
        razorpayPaymentId: "pay_TAMPERED",
        razorpaySignature: sig,
        secret,
      })
    ).toBe(false);
  });

  it("verifies webhook signatures over raw body", () => {
    const secret = "wh_secret_456";
    const rawBody = JSON.stringify({ event: "payment.captured" });
    const sig = crypto
      .createHmac("sha256", secret)
      .update(rawBody)
      .digest("hex");

    expect(verifyRazorpayWebhookSignature(rawBody, sig, secret)).toBe(true);
    expect(verifyRazorpayWebhookSignature(rawBody + " ", sig, secret)).toBe(false);
  });
});

describe("order state transitions", () => {
  it("allows valid transitions and blocks invalid ones", () => {
    expect(canTransitionOrderStatus("pending_payment", "paid")).toBe(true);
    expect(canTransitionOrderStatus("paid", "processing")).toBe(true);
    expect(canTransitionOrderStatus("shipped", "delivered")).toBe(true);
    expect(canTransitionOrderStatus("delivered", "pending_payment")).toBe(false);
    expect(canTransitionOrderStatus("refunded", "paid")).toBe(false);
  });
});

describe("rate limiter", () => {
  it("enforces limit within window", () => {
    const key = `test-limit-${Date.now()}`;
    expect(checkRateLimit(key, 2, 10000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 10000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 10000).allowed).toBe(false);
  });
});

describe("image URL resolution", () => {
  it("resolves Supabase Storage refs when SUPABASE_URL is set", () => {
    const prev = process.env.SUPABASE_URL;
    const prevBucket = process.env.SUPABASE_STORAGE_BUCKET;
    process.env.SUPABASE_URL = "https://example.supabase.co";
    process.env.SUPABASE_STORAGE_BUCKET = "product-images";
    expect(resolveProductImageUrl("supabase:products/abc.jpg")).toBe(
      "https://example.supabase.co/storage/v1/object/public/product-images/products/abc.jpg"
    );
    expect(resolveProductImageUrl("/uploads/local.webp")).toBe("/uploads/local.webp");
    if (prev === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = prev;
    if (prevBucket === undefined) delete process.env.SUPABASE_STORAGE_BUCKET;
    else process.env.SUPABASE_STORAGE_BUCKET = prevBucket;
  });
});
