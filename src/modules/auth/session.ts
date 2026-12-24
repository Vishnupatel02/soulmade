import { cache } from "react";
import { cookies, headers } from "next/headers";
import { eq, and, gt } from "drizzle-orm";
import { getDb } from "@/db/client";
import { adminSessions, adminUsers, auditLog } from "@/db/schema";
import {
  generateOpaqueToken,
  hashToken,
  hashIp,
  verifyPassword,
} from "@/lib/security";
import { getClientIpFromHeaders } from "@/lib/rate-limit";
import { hasDatabaseUrl } from "@/lib/env";

export const ADMIN_SESSION_COOKIE = "hc_admin_session";
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes

export interface AdminSessionUser {
  id: string;
  email: string;
  name: string | null;
}

export async function recordAuditLog(params: {
  adminUserId?: string | null;
  action: string;
  entityType?: string;
  entityId?: string;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  try {
    const db = getDb();
    await db.insert(auditLog).values({
      adminUserId: params.adminUserId ?? null,
      action: params.action,
      entityType: params.entityType ?? null,
      entityId: params.entityId ?? null,
      metadata: params.metadata ?? null,
    });
  } catch {
    // Do not break primary flow if audit write fails
  }
}

/**
 * Request-scoped deduplicated admin session lookup (React.cache).
 * Never caches across different requests or users.
 */
export const getAdminSession = cache(async (): Promise<AdminSessionUser | null> => {
  if (!hasDatabaseUrl()) return null;
  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
    if (!rawToken) return null;

    const hashed = hashToken(rawToken);
    const db = getDb();
    const now = new Date();

    const rows = await db
      .select({
        userId: adminUsers.id,
        email: adminUsers.email,
        name: adminUsers.name,
        isActive: adminUsers.isActive,
      })
      .from(adminSessions)
      .innerJoin(adminUsers, eq(adminSessions.adminUserId, adminUsers.id))
      .where(and(eq(adminSessions.id, hashed), gt(adminSessions.expiresAt, now)))
      .limit(1);

    const row = rows[0];
    if (!row || !row.isActive) return null;
    return { id: row.userId, email: row.email, name: row.name };
  } catch {
    return null;
  }
});

export async function requireAdmin(): Promise<AdminSessionUser> {
  const session = await getAdminSession();
  if (!session) {
    throw new Error("UNAUTHORISED");
  }
  return session;
}

export async function authenticateAdmin(
  email: string,
  password: string
): Promise<{ ok: true; user: AdminSessionUser } | { ok: false; error: string }> {
  if (!hasDatabaseUrl()) {
    return {
      ok: false,
      error: "Database is not configured. Set SUPABASE_DATABASE_URL or DATABASE_URL first.",
    };
  }

  const db = getDb();
  const normalisedEmail = email.trim().toLowerCase();
  const now = new Date();

  const [user] = await db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.email, normalisedEmail))
    .limit(1);

  if (!user || !user.isActive) {
    void recordAuditLog({
      action: "admin.login_failed",
      metadata: { reason: "not_found_or_inactive" },
    });
    return { ok: false, error: "Invalid email or password." };
  }

  if (user.lockedUntil && user.lockedUntil > now) {
    return {
      ok: false,
      error: "Too many failed attempts. Please wait 15 minutes and try again.",
    };
  }

  const valid = verifyPassword(password, user.passwordHash);
  if (!valid) {
    const nextFailed = user.failedLoginCount + 1;
    const lockedUntil =
      nextFailed >= MAX_FAILED_ATTEMPTS
        ? new Date(now.getTime() + LOCKOUT_MS)
        : null;

    await db
      .update(adminUsers)
      .set({
        failedLoginCount: nextFailed,
        lockedUntil,
        updatedAt: now,
      })
      .where(eq(adminUsers.id, user.id));

    void recordAuditLog({
      adminUserId: user.id,
      action: "admin.login_failed",
      entityType: "admin_user",
      entityId: user.id,
      metadata: { failedCount: nextFailed },
    });
    return { ok: false, error: "Invalid email or password." };
  }

  // Create session token and store only its hash
  const rawToken = generateOpaqueToken(32);
  const hashed = hashToken(rawToken);
  const expiresAt = new Date(now.getTime() + SESSION_DURATION_MS);
  const hdrs = await headers();
  const ip = getClientIpFromHeaders(hdrs);

  await Promise.all([
    db.insert(adminSessions).values({
      id: hashed,
      adminUserId: user.id,
      expiresAt,
      ipHash: hashIp(ip),
      userAgent: hdrs.get("user-agent")?.slice(0, 200) ?? null,
    }),
    db
      .update(adminUsers)
      .set({
        failedLoginCount: 0,
        lockedUntil: null,
        lastLoginAt: now,
        updatedAt: now,
      })
      .where(eq(adminUsers.id, user.id)),
  ]);

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });

  void recordAuditLog({
    adminUserId: user.id,
    action: "admin.login_succeeded",
    entityType: "admin_user",
    entityId: user.id,
  });

  return {
    ok: true,
    user: { id: user.id, email: user.email, name: user.name },
  };
}

export async function logoutAdmin(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (rawToken && hasDatabaseUrl()) {
    try {
      const db = getDb();
      await db
        .delete(adminSessions)
        .where(eq(adminSessions.id, hashToken(rawToken)));
    } catch {
      // Ignore cleanup failures on logout
    }
  }
  cookieStore.delete(ADMIN_SESSION_COOKIE);
}
