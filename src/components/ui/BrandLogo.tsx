"use client";

import { useState } from "react";
import { SITE_CONFIG } from "@/lib/site";

/**
 * Reusable brand logo loaded from `public/brand/logo.png`.
 * Gracefully hides itself if the owner has not placed the logo file yet
 * (never renders a broken image icon or invented placeholder logo).
 */
export function BrandLogo({
  className = "",
  alt = SITE_CONFIG.fullBrandTitle,
  decorative = false,
}: {
  className?: string;
  alt?: string;
  decorative?: boolean;
}) {
  const [missing, setMissing] = useState(false);

  if (missing) return null;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={SITE_CONFIG.logoPath}
      alt={decorative ? "" : alt}
      aria-hidden={decorative ? true : undefined}
      onError={() => setMissing(true)}
      className={className}
    />
  );
}
