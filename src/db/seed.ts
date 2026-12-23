import { getDb } from "./client";
import { categories } from "./schema";
import { CONFIRMED_CATEGORIES } from "../lib/site";

/**
 * Seeds confirmed product categories (including Bouquets, Mould Art, Resin Art, Photo Frames).
 * Per D-005: no fabricated products, prices, testimonials, or business contact details.
 * Safe to re-run (idempotent via onConflictDoNothing).
 */
async function main() {
  const db = getDb();
  for (let i = 0; i < CONFIRMED_CATEGORIES.length; i += 1) {
    const cat = CONFIRMED_CATEGORIES[i];
    await db
      .insert(categories)
      .values({
        name: cat.name,
        slug: cat.slug,
        description: cat.summary,
        sortOrder: i + 1,
      })
      .onConflictDoNothing({ target: categories.slug });
  }
  console.log(`Seeded ${CONFIRMED_CATEGORIES.length} categories.`);
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
