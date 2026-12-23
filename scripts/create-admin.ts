/**
 * Creates the initial administrator account securely from environment variables or CLI args.
 * Usage:
 *   ADMIN_EMAIL=owner@example.com ADMIN_PASSWORD="StrongPassword123!" npx tsx scripts/create-admin.ts
 * Never hardcode real credentials in this file or commit them to Git.
 */
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

import { eq } from "drizzle-orm";
import { getDb } from "../src/db/client";
import { adminUsers } from "../src/db/schema";
import { hashPassword } from "../src/lib/security";

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || "Shop Owner";

  if (!email || !email.includes("@")) {
    throw new Error("Set ADMIN_EMAIL environment variable to a valid email address.");
  }
  if (!password || password.length < 10) {
    throw new Error("Set ADMIN_PASSWORD environment variable (at least 10 characters).");
  }

  const db = getDb();
  const passwordHash = hashPassword(password);

  const [existing] = await db
    .select({ id: adminUsers.id })
    .from(adminUsers)
    .where(eq(adminUsers.email, email))
    .limit(1);

  if (existing) {
    await db
      .update(adminUsers)
      .set({
        passwordHash,
        isActive: true,
        failedLoginCount: 0,
        lockedUntil: null,
        passwordChangedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(adminUsers.id, existing.id));
    console.log(`Updated password for existing admin: ${email}`);
  } else {
    await db.insert(adminUsers).values({
      email,
      passwordHash,
      name,
      isActive: true,
      passwordChangedAt: new Date(),
    });
    console.log(`Created admin user: ${email}`);
  }
}

main().catch((err) => {
  console.error("Failed to create admin user:", err instanceof Error ? err.message : err);
  process.exit(1);
});
