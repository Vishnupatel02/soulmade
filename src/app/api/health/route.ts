import { NextResponse } from "next/server";
import { getConfiguredDatabaseUrl, getDatabaseProviderLabel } from "@/lib/env";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    databaseConfigured: Boolean(getConfiguredDatabaseUrl()),
    databaseProvider: getDatabaseProviderLabel(),
    timestamp: new Date().toISOString(),
  });
}
