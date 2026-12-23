import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { requireDatabaseUrl } from "@/lib/env";
import * as schema from "./schema";

type DatabaseInstance = ReturnType<typeof drizzle<typeof schema>>;

let cachedDb: DatabaseInstance | null = null;

/**
 * Returns the singleton Drizzle database client.
 * Uses Neon's HTTP driver for serverless compatibility.
 */
export function getDb(): DatabaseInstance {
  if (cachedDb) return cachedDb;
  const sql = neon(requireDatabaseUrl());
  cachedDb = drizzle(sql, { schema });
  return cachedDb;
}
