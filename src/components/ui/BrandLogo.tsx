"use client";

import { useState } from "react";
import { SITE_CONFIG } from "@/lib/site";

/**
 * Reusable brand logo loaded from `public/brand/logo.png` (1254x1125).
 * Always declares intrinsic width/height so browsers reserve exact space
 * before download finishes (prevents CLS and horizontal wordmark jump).
 */
export function BrandLogo({
  className = "",
  alt = SITE_CONFIG.fullBrandTitle,
  decorative = false,
  eager = false,
}: {
  className?: string;
  alt?: string;
  decorative?: boolean;
  eager?: boolean;
}) {
  const [missing, setMissing] = useState(false);

  if (missing) return null;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={SITE_CONFIG.logoPath}
      width={1254}
      height={1125}
      alt={decorative ? "" : alt}
      aria-hidden={decorative ? true : undefined}
      loading={eager ? "eager" : "lazy"}
      decoding={eager ? "sync" : "async"}
      onError={() => setMissing(true)}
      className={`aspect-[1254/1125] ${className}`}
    />
  );
}
