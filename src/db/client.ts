import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { requireDatabaseUrl } from "@/lib/env";
import * as schema from "./schema";

type DatabaseInstance = ReturnType<typeof drizzle<typeof schema>>;

const globalForDb = globalThis as typeof globalThis & {
  __soulmadeDb?: DatabaseInstance;
};

/**
 * Returns the singleton Drizzle database client backed by Supabase PostgreSQL
 * (Mumbai ap-south-1) via postgres.js.
 * Uses `prepare: false` for PgBouncer transaction pooler (port 6543) compatibility
 * and `max: 1` for serverless function isolation.
 */
export function getDb(): DatabaseInstance {
  if (globalForDb.__soulmadeDb) return globalForDb.__soulmadeDb;
  const client = postgres(requireDatabaseUrl(), {
    prepare: false,
    ssl: "require",
    max: 1,
  });
  const db = drizzle(client, { schema });
  globalForDb.__soulmadeDb = db;
  return db;
}
