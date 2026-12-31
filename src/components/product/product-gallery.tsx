"use client";

import { ImageOff } from "lucide-react";
import { useState } from "react";

import { cn } from "@/lib/utils";

export interface GalleryImage {
  src: string;
  alt: string;
}

export function ProductGallery({ images, name }: { images: GalleryImage[]; name: string }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const selected = images[selectedIndex];

  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-border bg-secondary shadow-card">
        {selected ? (
          // Seller-hosted image: plain img avoids an optimizer host allow-list.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={selected.src}
            src={selected.src}
            alt={selected.alt}
            decoding="async"
            className="size-full object-cover"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-primary/85 via-primary/70 to-charcoal p-8 text-center text-white">
            <ImageOff className="size-10" aria-hidden="true" />
            <p className="font-display text-2xl font-extrabold leading-tight">{name}</p>
            <p className="text-sm text-white/75">No preview images yet</p>
          </div>
        )}
      </div>

      {images.length > 1 ? (
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Product previews">
          {images.map((image, index) => (
            <button
              key={`${image.src}-${index}`}
              type="button"
              onClick={() => setSelectedIndex(index)}
              aria-pressed={index === selectedIndex}
              aria-label={`Show preview ${index + 1}`}
              className={cn(
                "relative aspect-[4/3] w-20 overflow-hidden rounded-md border bg-secondary transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                index === selectedIndex
                  ? "border-primary ring-2 ring-primary/40"
                  : "border-border hover:border-primary/50",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.src}
                alt=""
                loading="lazy"
                decoding="async"
                className="size-full object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
