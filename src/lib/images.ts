import { buildSupabasePublicUrl } from "@/lib/storage/supabase";

/**
 * Resolves stored image identifiers into safe browser-renderable URLs.
 * Supports:
 * - Supabase Storage refs (`supabase:<objectPath>`)
 * - Local dev uploads stored under `/uploads/...`
 * - Already-qualified `https://` URLs
 * - Cloudinary public IDs when `CLOUDINARY_CLOUD_NAME` is set
 */
export function resolveProductImageUrl(
  publicId: string | null | undefined,
  cloudName?: string | null
): string | null {
  if (!publicId) return null;
  if (publicId.startsWith("supabase:")) {
    const objectPath = publicId.slice("supabase:".length);
    return buildSupabasePublicUrl(objectPath);
  }
  if (publicId.startsWith("/uploads/")) return publicId;
  if (publicId.startsWith("https://")) return publicId;
  const activeCloud = cloudName ?? process.env.CLOUDINARY_CLOUD_NAME;
  if (!activeCloud) return null;
  return `https://res.cloudinary.com/${encodeURIComponent(activeCloud)}/image/upload/f_auto,q_auto,c_fill,w_900,h_1125/${publicId}`;
}
