import { NextRequest, NextResponse } from "next/server";
import path from "node:path";
import { readFile } from "node:fs/promises";
import { getAdminSession } from "@/modules/auth/session";

const MIME_BY_EXT: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

/**
 * Admin-only private reader for customer custom-order reference photographs.
 * Returns 401 for unauthenticated requests so customers can never access
 * another customer's uploaded images.
 */
export async function GET(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  const ref = req.nextUrl.searchParams.get("ref")?.trim() ?? "";
  if (ref.includes("..") || ref.includes("\\")) {
    return NextResponse.json({ error: "Invalid reference." }, { status: 400 });
  }

  if (ref.startsWith("local-private:")) {
    const fileName = ref.slice("local-private:".length);
    if (!/^\d+-[a-f0-9]+\.(jpg|png|webp)$/.test(fileName)) {
      return NextResponse.json({ error: "Invalid file name." }, { status: 400 });
    }
    try {
      const filePath = path.join(process.cwd(), "storage", "custom-requests", fileName);
      const data = await readFile(filePath);
      const ext = path.extname(fileName).toLowerCase();
      return new NextResponse(new Uint8Array(data), {
        status: 200,
        headers: {
          "Content-Type": MIME_BY_EXT[ext] ?? "application/octet-stream",
          "Cache-Control": "private, no-store",
          "X-Content-Type-Options": "nosniff",
        },
      });
    } catch {
      return NextResponse.json({ error: "Image not found." }, { status: 404 });
    }
  }

  if (ref.startsWith("supabase-private:")) {
    const objectPath = ref.slice("supabase-private:".length);
    if (!/^custom-requests\/\d+-[a-f0-9]+\.(jpg|png|webp)$/.test(objectPath)) {
      return NextResponse.json({ error: "Invalid object path." }, { status: 400 });
    }
    const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/+$/, "");
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const privateBucket = process.env.SUPABASE_CUSTOM_REQUESTS_BUCKET?.trim();
    if (!supabaseUrl || !serviceKey || !privateBucket) {
      return NextResponse.json({ error: "Storage not configured." }, { status: 503 });
    }
    const endpoint = `${supabaseUrl}/storage/v1/object/${encodeURIComponent(privateBucket)}/${objectPath}`;
    const res = await fetch(endpoint, {
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        apikey: serviceKey,
      },
    });
    if (!res.ok) {
      return NextResponse.json({ error: "Image not found." }, { status: 404 });
    }
    const bytes = await res.arrayBuffer();
    const contentType = res.headers.get("content-type") ?? "image/jpeg";
    return new NextResponse(new Uint8Array(bytes), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  return NextResponse.json({ error: "Unsupported reference." }, { status: 400 });
}
