"use client";

import { useState } from "react";
import Image from "next/image";

export default function PhotoGallery({ photos, alt }: { photos: string[]; alt: string }) {
  const [active, setActive] = useState(0);

  return (
    <div className="flex flex-col gap-2">
      <div className="relative w-full aspect-square bg-border/20 rounded-card overflow-hidden">
        <Image src={photos[active]} alt={alt} fill sizes="500px" className="object-cover" />
      </div>
      {photos.length > 1 && (
        <div className="flex gap-2">
          {photos.map((photo, i) => (
            <button
              key={photo}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Lihat foto ${i + 1}`}
              aria-current={i === active}
              className={`relative w-16 h-16 rounded-btn overflow-hidden shrink-0 border-2 transition-colors ${
                i === active ? "border-primary-dark" : "border-transparent"
              }`}
            >
              <Image src={photo} alt="" fill sizes="64px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
