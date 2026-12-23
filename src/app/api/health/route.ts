import { NextResponse } from "next/server";
import { getEnv } from "@/lib/env";

export async function GET() {
  const env = getEnv();
  return NextResponse.json({
    status: "ok",
    databaseConfigured: Boolean(env.DATABASE_URL),
    timestamp: new Date().toISOString(),
  });
}
