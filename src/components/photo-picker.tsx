"use client";

import { useState } from "react";
import { compressImage } from "@/lib/compress-image";

export type PickedPhoto = { file: File; preview: string };

const MAX_PHOTOS = 3;

export default function PhotoPicker({
  photos,
  onChange,
  error,
  itemName,
}: {
  photos: PickedPhoto[];
  onChange: (photos: PickedPhoto[]) => void;
  error?: string;
  itemName?: string;
}) {
  const [dragging, setDragging] = useState(false);

  async function handleFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    await addFiles(files);
  }

  async function addFiles(picked: File[]) {
    // Dropped files bypass the input's accept filter, so check the type here.
    const files = picked
      .filter((f) => /^image\/(jpeg|png|webp)$/.test(f.type))
      .slice(0, MAX_PHOTOS - photos.length);
    if (files.length === 0) return;

    const compressed = await Promise.all(files.map((f) => compressImage(f)));
    const oversized = compressed.some((f) => f.size > 2 * 1024 * 1024);
    if (oversized) {
      onChange(photos);
      return;
    }
    const next = [...photos, ...compressed.map((file) => ({ file, preview: URL.createObjectURL(file) }))];
    onChange(next);
  }

  function removeAt(index: number) {
    onChange(photos.filter((_, i) => i !== index));
  }

  return (
    <div>
      <label htmlFor="foto" className="text-sm text-text-secondary block mb-1">
        Foto Barang (1-3 foto)
      </label>
      {photos.length > 0 && (
        <div className="flex gap-2 mb-2">
          {photos.map((p, i) => (
            <div key={p.preview} className="relative w-16 h-16 rounded-btn overflow-hidden shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.preview}
                alt={itemName || `Foto ${i + 1}`}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => removeAt(i)}
                aria-label={`Hapus foto ${i + 1}`}
                className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/60 text-white text-xs flex items-center justify-center"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
      {photos.length < MAX_PHOTOS && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            addFiles(Array.from(e.dataTransfer.files));
          }}
          className={`rounded-btn border border-dashed p-2.5 transition-colors ${
            dragging ? "border-primary-dark bg-primary/20" : "border-border"
          }`}
        >
          <input
            id="foto"
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFiles}
            className="block w-full text-sm min-h-[44px]"
          />
          <p className="hidden lg:block text-xs text-text-secondary mt-1">
            Atau seret foto ke sini.
          </p>
        </div>
      )}
      {error && <p className="text-warning text-sm mt-1">{error}</p>}
    </div>
  );
}
