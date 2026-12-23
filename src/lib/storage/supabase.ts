/**
 * Server-only Supabase Storage REST helper.
 * Never import this file from client components.
 * Uses SUPABASE_SERVICE_ROLE_KEY solely on the server for admin uploads and deletions.
 */

const STORAGE_PREFIX = "supabase:";

export function isSupabaseStorageConfigured(): boolean {
  return Boolean(
    process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

export function getSupabaseBucket(): string {
  return process.env.SUPABASE_STORAGE_BUCKET?.trim() || "product-images";
}

export function buildSupabasePublicUrl(objectPath: string): string | null {
  const baseUrl = process.env.SUPABASE_URL?.replace(/\/+$/, "");
  if (!baseUrl) return null;
  const bucket = getSupabaseBucket();
  const cleanPath = objectPath.replace(/^\/+/, "");
  return `${baseUrl}/storage/v1/object/public/${encodeURIComponent(bucket)}/${cleanPath}`;
}

export async function uploadToSupabaseStorage(params: {
  objectPath: string;
  buffer: Buffer;
  contentType: string;
}): Promise<{ ok: true; imageRef: string } | { ok: false; error: string }> {
  const baseUrl = process.env.SUPABASE_URL?.replace(/\/+$/, "");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!baseUrl || !serviceKey) {
    return { ok: false, error: "Supabase Storage is not configured." };
  }

  const bucket = getSupabaseBucket();
  const cleanPath = params.objectPath.replace(/^\/+/, "");
  const endpoint = `${baseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${cleanPath}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        apikey: serviceKey,
        "Content-Type": params.contentType,
        "x-upsert": "false",
      },
      body: new Uint8Array(params.buffer),
      signal: controller.signal,
    });

    if (!res.ok) {
      return {
        ok: false,
        error: `Supabase Storage upload failed with status ${res.status}.`,
      };
    }

    return { ok: true, imageRef: `${STORAGE_PREFIX}${cleanPath}` };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Supabase upload error.",
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function deleteFromSupabaseStorage(
  imageRef: string
): Promise<void> {
  if (!imageRef.startsWith(STORAGE_PREFIX)) return;
  const baseUrl = process.env.SUPABASE_URL?.replace(/\/+$/, "");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!baseUrl || !serviceKey) return;

  const bucket = getSupabaseBucket();
  const objectPath = imageRef.slice(STORAGE_PREFIX.length).replace(/^\/+/, "");
  const endpoint = `${baseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${objectPath}`;

  try {
    await fetch(endpoint, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        apikey: serviceKey,
      },
    });
  } catch {
    // Do not block DB image removal if remote cleanup fails
  }
}
