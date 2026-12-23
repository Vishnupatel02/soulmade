/**
 * Lightweight keyword / synonym expansion for handmade gift search.
 * Keeps search entirely inside PostgreSQL (no external search service required).
 */

const SYNONYM_GROUPS: string[][] = [
  ["flower", "flowers", "floral", "bouquet", "bouquets", "rose", "tulip", "lily", "sunflower"],
  ["gift", "gifts", "gifting", "present", "handmade", "handcrafted", "custom", "personalised", "personalized"],
  ["crochet", "yarn", "knitted", "knit", "handmade"],
  ["bag", "bags", "tote", "pouch", "purse"],
  ["resin", "epoxy", "keepsake", "coaster", "keychain"],
  ["mould", "mold", "cast", "gypsum", "plaster", "decor"],
  ["frame", "frames", "photo", "picture", "collage"],
];

export function expandSearchTerms(rawQuery: string): string[] {
  const cleaned = rawQuery
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, " ");
  if (!cleaned) return [];

  const tokens = cleaned.split(/\s+/).filter((t) => t.length >= 2);
  const expanded = new Set<string>([cleaned, ...tokens]);

  for (const token of tokens) {
    for (const group of SYNONYM_GROUPS) {
      if (group.includes(token)) {
        for (const synonym of group) {
          expanded.add(synonym);
        }
      }
    }
  }

  // Cap total terms to keep SQL query small and predictable
  return Array.from(expanded).slice(0, 24);
}
