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

  if (missing) {
    return (
      <div className="border border-dashed border-cotton-200 bg-cotton-100 p-6 text-[0.875rem] text-ink-soft">
        <p className="font-bold text-ink">Customer feedback screenshot pending</p>
        <p className="mt-1">
          Copy your WhatsApp feedback collage image to{" "}
          <code className="bg-cotton-50 px-1 py-0.5 text-ink">
            public{src}
          </code>{" "}
          to display it here. No testimonials or ratings are fabricated.
        </p>
      </div>
    );
  }

  return (
    <div className="stitch-frame bg-cotton-100">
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
