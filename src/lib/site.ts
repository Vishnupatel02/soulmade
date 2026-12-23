/**
 * Single source of truth for unconfirmed brand identity and store constants.
 * Per D-005: do not invent contact details, addresses, GST numbers, or claims.
 * Replace these values once the business owner answers PROJECT_REQUIREMENTS.md section 5.
 */

export const SITE_CONFIG = {
  /** Temporary descriptive title until the owner confirms the real brand name. */
  brandName: "Handmade Crochet",
  tagline: "Small-batch crochet pieces made by hand.",
  isBrandNameFinal: false,
} as const;

export const CONFIRMED_CATEGORIES = [
  {
    name: "Flower bouquets",
    slug: "bouquets",
    summary: "Crochet flower arrangements built to last.",
  },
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
