import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import path from "node:path";
import { mkdir, writeFile } from "node:fs/promises";
import { getAdminSession } from "@/modules/auth/session";
import {
  isSupabaseStorageConfigured,
  uploadToSupabaseStorage,
} from "@/lib/storage/supabase";

const MAX_BYTES = 8 * 1024 * 1024; // 8 MB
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

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No image file provided." }, { status: 400 });
  }

  const ext = ALLOWED_MIME[file.type];
  if (!ext) {
    return NextResponse.json(
      { error: "Only JPG, PNG, and WebP images are allowed. SVG is blocked." },
      { status: 400 }
    );
  }

  if (file.size <= 0 || file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Image must be smaller than 8 MB." },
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

  const safeFileName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;

  // 1. Primary: Supabase Storage (server-side service role, never exposed to client)
  if (isSupabaseStorageConfigured()) {
    const uploaded = await uploadToSupabaseStorage({
      objectPath: `products/${safeFileName}`,
      buffer,
      contentType: file.type,
    });
    if (!uploaded.ok) {
      return NextResponse.json({ error: uploaded.error }, { status: 502 });
    }
    return NextResponse.json({
      ok: true,
      provider: "supabase",
      imageRef: uploaded.imageRef,
    });
  }

  // 2. Fallback: Cloudinary (if configured)
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (cloudName && apiKey && apiSecret) {
    const timestamp = Math.floor(Date.now() / 1000);
    const folder = "handmade-crochet";
    const toSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
    const signature = crypto.createHash("sha1").update(toSign).digest("hex");

    const uploadForm = new FormData();
    uploadForm.append("file", new Blob([buffer], { type: file.type }), `upload${ext}`);
    uploadForm.append("api_key", apiKey);
    uploadForm.append("timestamp", String(timestamp));
    uploadForm.append("folder", folder);
    uploadForm.append("signature", signature);

    const cloudRes = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
      { method: "POST", body: uploadForm }
    );
    if (!cloudRes.ok) {
      return NextResponse.json(
        { error: "Cloudinary upload failed." },
        { status: 502 }
      );
    }
    const data = (await cloudRes.json()) as { public_id: string };
    return NextResponse.json({ ok: true, imageRef: data.public_id });
  }

  // 3. Local development fallback (safe random filename, never uses user filename)
  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadsDir, { recursive: true });
  await writeFile(path.join(uploadsDir, safeFileName), buffer);

  return NextResponse.json({
    ok: true,
    provider: "local",
    imageRef: `/uploads/${safeFileName}`,
  });
}
