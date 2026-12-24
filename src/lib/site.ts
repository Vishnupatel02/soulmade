/**
 * Single source of truth for brand identity, navigation categories,
 * social links, and testimonial screenshots.
 * Per D-005: do not invent contact details, UPI IDs, ratings, reviews, or claims.
 */

export const SITE_CONFIG = {
  brandName: "soulmade",
  brandSubtitle: "handcrafted gifts",
  fullBrandTitle: "soulmade handcrafted gifts",
  tagline: "Handcrafted bouquets, mould art, resin art, and photo frames.",
  whatsappDisplay: "+91 90529 11475",
  whatsappDefaultMessage:
    "Hi! I visited your SOULMADE website and I'm interested in your handmade products. Could you please help me?",
  whatsappUrl: `https://wa.me/919052911475?text=${encodeURIComponent(
    "Hi! I visited your SOULMADE website and I'm interested in your handmade products. Could you please help me?"
  )}`,
  instagramHandle: "@soul.made69",
  instagramUrl: "https://www.instagram.com/soul.made69/",
  logoPath: "/brand/logo.png",
} as const;

/**
 * Primary horizontal category navigation shown in the header.
 */
export const PRIMARY_NAV_CATEGORIES = [
  {
    name: "Bouquets",
    slug: "bouquets",
    summary: "Handmade crochet flower bouquets built to last.",
  },
  {
    name: "Mould Art",
    slug: "mould-art",
    summary: "Hand-cast mould art pieces for gifting and decor.",
  },
  {
    name: "Resin Art",
    slug: "resin-art",
    summary: "Hand-poured resin gifts and decorative keepsakes.",
  },
  {
    name: "Photo Frames",
    slug: "photo-frames",
    summary: "Handcrafted photo frames personalised for your memories.",
  },
  {
    name: "Keychains",
    slug: "keychains",
    summary: "Handmade crochet and craft keychains for bags and keys.",
  },
  {
    name: "Other",
    slug: "other",
    summary: "Additional handmade gifts and one-of-a-kind craft pieces.",
  },
] as const;

/**
 * Full category list (preserves existing slugs and includes all primary categories).
 */
export const CONFIRMED_CATEGORIES = [
  ...PRIMARY_NAV_CATEGORIES,
  {
    name: "Handmade bags",
    slug: "bags",
    summary: "Everyday crochet totes, pouches, and shoulder bags.",
  },
  {
    name: "Chains and accessories",
    slug: "chains-and-accessories",
    summary: "Small wearable pieces, keychains, and hair accessories.",
  },
  {
    name: "Decorative flowers",
    slug: "decorative-flowers",
    summary: "Single stems and floral accents for gifts or desks.",
  },
  {
    name: "Home decoration",
    slug: "home-decoration",
    summary: "Coasters, hanging accents, and table pieces.",
  },
  {
    name: "Custom orders",
    slug: "custom",
    summary: "Made to order pieces in your chosen colours and sizes.",
  },
] as const;

/**
 * Customer feedback screenshot paths inside `public/testimonials/`.
 * Add new screenshots here without changing component code.
 */
export const TESTIMONIAL_SCREENSHOTS = [
  {
    src: "/testimonials/whatsapp-feedback-1.webp",
    alt: "Customer WhatsApp feedback collage for soulmade handcrafted gifts",
  },
] as const;
