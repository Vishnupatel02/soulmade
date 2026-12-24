import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import path from "node:path";
import { mkdir, writeFile } from "node:fs/promises";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB per reference photo
const ALLOWED_MIME: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

function hasValidImageMagicBytes(buf: Buffer, mime: string): boolean {
  if (buf.length < 12) return false;
  if (mime === "image/jpeg") {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mime === "image/png") {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47
    );
  }
  if (mime === "image/webp") {
    return (
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  return false;
}

/**
 * Private upload endpoint for customer custom-order reference photographs.
 * Files are NEVER placed under `public/` so customers cannot browse or guess
 * another customer's uploads. Only authenticated admins can read them via
 * `/api/admin/custom-requests/image`.
 */
export async function POST(req: NextRequest) {
  const ip = getClientIpFromHeaders(req.headers);
  const limit = checkRateLimit(`custom_order_upload:${ip}`, 15, 60 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many uploads recently. Please try again later." },
      { status: 429 }
    );
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid upload request." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No image file provided." }, { status: 400 });
  }

  const ext = ALLOWED_MIME[file.type];
  if (!ext) {
    return NextResponse.json(
      { error: "Only JPG, PNG, and WebP images are allowed." },
      { status: 400 }
    );
  }

  if (file.size <= 0 || file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Each reference image must be 5 MB or smaller." },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!hasValidImageMagicBytes(buffer, file.type)) {
    return NextResponse.json(
      { error: "File content does not match the declared image format." },
      { status: 400 }
    );
  }

  const safeFileName = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${ext}`;

  // Store privately in Supabase Storage if a dedicated private bucket is configured
  const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/+$/, "");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const privateBucket = process.env.SUPABASE_CUSTOM_REQUESTS_BUCKET?.trim();
  if (supabaseUrl && serviceKey && privateBucket) {
    const objectPath = `custom-requests/${safeFileName}`;
    const endpoint = `${supabaseUrl}/storage/v1/object/${encodeURIComponent(privateBucket)}/${objectPath}`;
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${serviceKey}`,
          apikey: serviceKey,
          "Content-Type": file.type,
          "x-upsert": "false",
        },
        body: new Uint8Array(buffer),
      });
      if (!res.ok) {
        return NextResponse.json(
          { error: "Could not upload reference photo." },
          { status: 502 }
        );
      }
      return NextResponse.json({
        ok: true,
        imageRef: `supabase-private:${objectPath}`,
      });
    } catch {
      return NextResponse.json(
        { error: "Could not upload reference photo." },
        { status: 502 }
      );
    }
  }

  // Default private local storage outside `public/`
  const privateDir = path.join(process.cwd(), "storage", "custom-requests");
  await mkdir(privateDir, { recursive: true });
  await writeFile(path.join(privateDir, safeFileName), buffer);

  return NextResponse.json({
    ok: true,
    imageRef: `local-private:${safeFileName}`,
  });
}
