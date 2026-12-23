import { getDb } from "./client";
import { categories } from "./schema";

/**
 * Seeds only the confirmed product categories.
 * Per D-005: no fabricated products, prices, testimonials, or business contact details.
 * Safe to re-run (idempotent via onConflictDoNothing).
 */
const INITIAL_CATEGORIES = [
  { name: "Flower bouquets", slug: "bouquets", sortOrder: 1 },
  { name: "Handmade bags", slug: "bags", sortOrder: 2 },
  {
    name: "Chains and accessories",
    slug: "chains-and-accessories",
    sortOrder: 3,
  },
  { name: "Decorative flowers", slug: "decorative-flowers", sortOrder: 4 },
  { name: "Home decoration", slug: "home-decoration", sortOrder: 5 },
  { name: "Custom orders", slug: "custom", sortOrder: 6 },
];

async function main() {
  const db = getDb();
  for (const cat of INITIAL_CATEGORIES) {
    await db
      .insert(categories)
      .values(cat)
      .onConflictDoNothing({ target: categories.slug });
  }
  console.log(`Seeded ${INITIAL_CATEGORIES.length} confirmed categories.`);
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
