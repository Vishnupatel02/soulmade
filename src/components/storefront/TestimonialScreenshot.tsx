"use client";

import { useState } from "react";

export function TestimonialScreenshot({
  src,
  alt,
}: {
  src: string;
  alt: string;
}) {
  const [missing, setMissing] = useState(false);

  if (missing) return null;

  return (
    <div className="overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setMissing(true)}
        className="block h-auto w-full rounded-[2px]"
      />
    </div>
  );
}
