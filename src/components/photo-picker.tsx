"use client";

import { useState } from "react";
import { CENTER_CROP, cropSquare, type SquareCrop } from "@/lib/compress-image";
import PhotoCropper from "@/components/photo-cropper";
import OtterMascot from "@/components/otter-mascot";

/** `file` is what gets uploaded; `original` and `crop` let the seller reframe it. */
export type PickedPhoto = { file: File; preview: string; original: File; crop: SquareCrop };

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
  const [cropping, setCropping] = useState<number | null>(null);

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

    // Every photo starts centre-cropped to the catalogue's square; "Atur" reframes it.
    const cropped = await Promise.all(files.map((f) => cropSquare(f)));
    const oversized = cropped.some((f) => f.size > 2 * 1024 * 1024);
    if (oversized) {
      onChange(photos);
      return;
    }
    const next = [
      ...photos,
      ...cropped.map((file, i) => ({
        file,
        preview: URL.createObjectURL(file),
        original: files[i],
        crop: CENTER_CROP,
      })),
    ];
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
      <div className="flex items-start gap-3 rounded-btn bg-secondary px-3 py-2.5 mb-2">
        <OtterMascot pose="phone" size={44} className="shrink-0" />
        <ul className="text-xs text-text-secondary list-disc pl-4 space-y-0.5">
          <li>Foto di cahaya alami, latar polos.</li>
          <li>Barang di tengah; foto otomatis dipotong persegi.</li>
          <li>Tunjukkan cacat atau bekas pakai dengan jujur.</li>
        </ul>
      </div>
      {photos.length > 0 && (
        <div className="flex gap-3 mb-2">
          {photos.map((p, i) => (
            <div key={p.preview} className="flex flex-col items-center gap-1 shrink-0">
              <div className="relative w-20 h-20 rounded-btn overflow-hidden bg-secondary">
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
                  className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/60 text-white text-sm flex items-center justify-center"
                >
                  ×
                </button>
              </div>
              <button
                type="button"
                onClick={() => setCropping(i)}
                aria-label={`Atur potongan foto ${i + 1}`}
                className="text-xs font-medium text-primary-dark hover:underline underline-offset-4 min-h-[44px] px-2"
              >
                Atur
              </button>
            </div>
          ))}
        </div>
      )}
      {cropping !== null && photos[cropping] && (
        <PhotoCropper
          original={photos[cropping].original}
          initial={photos[cropping].crop}
          onClose={() => setCropping(null)}
          onSave={(file, crop) => {
            const index = cropping;
            URL.revokeObjectURL(photos[index].preview);
            onChange(
              photos.map((photo, i) =>
                i === index ? { ...photo, file, crop, preview: URL.createObjectURL(file) } : photo
              )
            );
            setCropping(null);
          }}
        />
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
