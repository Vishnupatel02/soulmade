import { NextRequest, NextResponse } from "next/server";
import { adminLoginSchema } from "@/lib/validation";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import { authenticateAdmin } from "@/modules/auth/session";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIpFromHeaders(req.headers);
    const limit = checkRateLimit(`admin_login:${ip}`, 10, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error: `Too many login attempts. Please wait ${limit.retryAfterSeconds} seconds.`,
        },
        { status: 429 }
      );
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { ok: false, error: "Invalid login request." },
        { status: 400 }
      );
    }

    const parsed = adminLoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message ?? "Enter email and password.",
        },
        { status: 400 }
      );
    }

    const res = await authenticateAdmin(parsed.data.email, parsed.data.password);
    if (!res.ok) {
      return NextResponse.json({ ok: false, error: res.error }, { status: 401 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error(
      "admin/login error:",
      err instanceof Error ? err.message : "Unknown error"
    );
    return NextResponse.json(
      {
        ok: false,
        error:
          "Unable to sign in right now due to a database or server error. Please try again.",
      },
      { status: 500 }
    );
  }
}
