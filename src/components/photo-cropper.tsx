"use client";

import { useEffect, useRef, useState } from "react";
import { clampCrop, cropSquare, type SquareCrop } from "@/lib/compress-image";

const VIEWPORT = 288;
const KEY_STEP = 0.02;

/**
 * Reframes one photo inside the catalogue's square: drag (or arrow keys) to
 * move, slider to zoom. Native <dialog> for the modal behaviour — focus trap,
 * Esc, inert page — without a library.
 */
export default function PhotoCropper({
  original,
  initial,
  onSave,
  onClose,
}: {
  original: File;
  initial: SquareCrop;
  onSave: (file: File, crop: SquareCrop) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement | null>(null);
  const [src] = useState(() => URL.createObjectURL(original));
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [crop, setCrop] = useState(initial);
  const [saving, setSaving] = useState(false);
  const drag = useRef<{ x: number; y: number; crop: SquareCrop } | null>(null);

  useEffect(() => {
    dialog.current?.showModal();
    return () => URL.revokeObjectURL(src);
  }, [src]);

  function update(next: SquareCrop) {
    if (size) setCrop(clampCrop(next, size.w, size.h));
  }

  // Source pixels per viewport pixel, for the current zoom.
  const scale = size ? VIEWPORT / (Math.min(size.w, size.h) / crop.zoom) : 1;

  async function save() {
    setSaving(true);
    const file = await cropSquare(original, crop);
    onSave(file, crop);
  }

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-labelledby="cropper-title"
      className="m-auto rounded-sheet bg-surface text-text-primary p-0 shadow-lift backdrop:bg-black/50 w-[min(92vw,22rem)]"
    >
      <div className="p-5">
        <h2 id="cropper-title" className="text-lg font-semibold">
          Atur foto
        </h2>
        <p className="text-sm text-text-secondary mt-1">
          Geser foto supaya barangnya pas di kotak. Begini tampilannya di katalog.
        </p>

        <div
          role="application"
          aria-label="Area potong foto. Gunakan tombol panah untuk menggeser."
          tabIndex={0}
          onKeyDown={(e) => {
            const moves: Record<string, [number, number]> = {
              ArrowLeft: [-KEY_STEP, 0],
              ArrowRight: [KEY_STEP, 0],
              ArrowUp: [0, -KEY_STEP],
              ArrowDown: [0, KEY_STEP],
            };
            const move = moves[e.key];
            if (!move) return;
            e.preventDefault();
            update({ ...crop, cx: crop.cx + move[0], cy: crop.cy + move[1] });
          }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { x: e.clientX, y: e.clientY, crop };
          }}
          onPointerMove={(e) => {
            if (!drag.current || !size) return;
            const start = drag.current;
            update({
              ...start.crop,
              cx: start.crop.cx - (e.clientX - start.x) / scale / size.w,
              cy: start.crop.cy - (e.clientY - start.y) / scale / size.h,
            });
          }}
          onPointerUp={() => {
            drag.current = null;
          }}
          className="relative mt-4 mx-auto overflow-hidden rounded-card bg-secondary cursor-grab active:cursor-grabbing touch-none select-none"
          style={{ width: VIEWPORT, height: VIEWPORT }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt=""
            draggable={false}
            onLoad={(e) => {
              const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
              setSize({ w, h });
              setCrop(clampCrop(initial, w, h));
            }}
            className="absolute max-w-none pointer-events-none"
            style={
              size
                ? {
                    width: size.w * scale,
                    height: size.h * scale,
                    left: VIEWPORT / 2 - crop.cx * size.w * scale,
                    top: VIEWPORT / 2 - crop.cy * size.h * scale,
                  }
                : { opacity: 0 }
            }
          />
        </div>

        <label className="mt-4 flex items-center gap-3 text-sm text-text-secondary">
          Zoom
          <input
            type="range"
            min={1}
            max={3}
            step={0.01}
            value={crop.zoom}
            onChange={(e) => update({ ...crop, zoom: Number(e.target.value) })}
            className="flex-1 accent-[var(--primary)] min-h-[44px]"
          />
        </label>

        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className="pressable inline-flex items-center px-4 rounded-btn border border-border text-sm font-medium min-h-[44px]"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={save}
            disabled={!size || saving}
            className="pressable inline-flex items-center px-5 rounded-btn bg-primary hover:bg-primary-hover text-on-primary text-sm font-semibold min-h-[44px] disabled:opacity-60"
          >
            {saving ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      </div>
    </dialog>
  );
}
