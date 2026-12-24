"use client";

import { useRef, useState } from "react";
import Image from "next/image";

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
  const touchStartX = useRef<number | null>(null);
  const current = images[selectedIndex] ?? images[0];

  function goPrev() {
    setSelectedIndex((prev) => (prev - 1 + images.length) % images.length);
  }

  function goNext() {
    setSelectedIndex((prev) => (prev + 1) % images.length);
  }

  function handleTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null || images.length < 2) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 40) return;
    if (delta < 0) goNext();
    else goPrev();
  }

  if (!current) {
    return (
      <div className="flex aspect-[4/5] w-full flex-col items-center justify-center rounded-[2px] bg-cotton-100 p-6 text-center sm:p-8">
        <p className="font-display text-[1.2rem] text-ink">
          Photograph pending
        </p>
        <p className="mt-2 max-w-[30ch] text-[0.875rem] text-ink-soft">
          Daylight photographs for {productName} will appear here once uploaded
          in the admin panel.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3 sm:space-y-4">
      <div
        className="relative aspect-[4/5] w-full overflow-hidden rounded-[2px] bg-cotton-100"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
          <Image
            src={current.url}
            alt={current.altText}
            fill
            priority={selectedIndex === 0}
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover select-none"
          />

          {images.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous image"
                onClick={goPrev}
                className="absolute left-2 top-1/2 flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center rounded-[4px] border border-cotton-200 bg-cotton-50/90 text-[1rem] font-bold text-ink"
              >
                &lt;
              </button>
              <button
                type="button"
                aria-label="Next image"
                onClick={goNext}
                className="absolute right-2 top-1/2 flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center rounded-[4px] border border-cotton-200 bg-cotton-50/90 text-[1rem] font-bold text-ink"
              >
                &gt;
              </button>
              <span
                aria-live="polite"
                className="tabular-nums absolute bottom-2 right-2 rounded-[2px] bg-cotton-50/90 px-2 py-0.5 text-[0.75rem] font-bold text-ink"
              >
                {selectedIndex + 1} / {images.length}
              </span>
            </>
          )}
      </div>

      {images.length > 1 && (
        <div
          className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1 sm:grid sm:grid-cols-4 sm:gap-3"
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
              className={`relative aspect-[4/5] w-16 shrink-0 overflow-hidden rounded-[2px] bg-cotton-100 sm:w-full ${
                idx === selectedIndex
                  ? "outline-2 outline-marigold outline-offset-1"
                  : ""
              }`}
            >
              <Image
                src={img.url}
                alt=""
                fill
                sizes="120px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
