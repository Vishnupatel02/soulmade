"use client";

import Image from "next/image";
import { useState } from "react";
import { SITE_CONFIG } from "@/lib/site";

/**
 * Reusable brand logo loaded from `public/brand/logo.png` (1254x1125).
 * Uses next/image so Vercel/Next serves a compact WebP/AVIF instead of the
 * raw 883 KB PNG while preserving exact proportions and preventing CLS.
 */
export function BrandLogo({
  className = "",
  alt = SITE_CONFIG.fullBrandTitle,
  decorative = false,
  eager = false,
  sizes,
}: {
  className?: string;
  alt?: string;
  decorative?: boolean;
  eager?: boolean;
  sizes?: string;
}) {
  const [missing, setMissing] = useState(false);

  if (missing) return null;

  return (
    <Image
      src={SITE_CONFIG.logoPath}
      width={1254}
      height={1125}
      alt={decorative ? "" : alt}
      aria-hidden={decorative ? true : undefined}
      priority={eager}
      loading={eager ? undefined : "lazy"}
      sizes={sizes ?? (decorative ? "(max-width: 640px) 92vw, 820px" : "96px")}
      onError={() => setMissing(true)}
      className={`aspect-[1254/1125] ${className}`}
    />
  );
}
