"use client";

import { useState } from "react";

export interface GalleryImage {
  id: string;
  url: string;
  altText: string;
}

export function ProductGallery({
  images,
  productName,
}: {
  images: GalleryImage[];
  productName: string;
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const current = images[selectedIndex] ?? images[0];

  if (!current) {
    return (
      <div className="stitch-frame bg-cotton-100">
        <div className="flex aspect-[4/5] w-full flex-col items-center justify-center rounded-[2px] border border-cotton-200 bg-cotton-100 p-8 text-center">
          <p className="font-display text-[1.2rem] text-ink">
            Photograph pending
          </p>
          <p className="mt-2 max-w-[30ch] text-[0.875rem] text-ink-soft">
            Daylight photographs for {productName} will appear here once uploaded
            in the admin panel.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="stitch-frame bg-cotton-100">
        <div className="aspect-[4/5] w-full overflow-hidden rounded-[2px] bg-cotton-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={current.url}
            alt={current.altText}
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      {images.length > 1 && (
        <div
          className="grid grid-cols-4 gap-3"
          role="group"
          aria-label="Product images"
        >
          {images.map((img, idx) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              aria-label={`View image ${idx + 1}: ${img.altText}`}
              aria-pressed={idx === selectedIndex}
              className={`aspect-[4/5] overflow-hidden rounded-[2px] border bg-cotton-100 ${
                idx === selectedIndex
                  ? "border-indigo-vat outline-2 outline-marigold outline-offset-1"
                  : "border-cotton-200"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.url}
                alt=""
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
