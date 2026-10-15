// Client-side downscale + re-encode to keep uploads under ~2MB without a library.
export async function compressImage(file: File, maxDim = 1600, quality = 0.82): Promise<File> {
  if (!file.type.startsWith("image/")) return file;

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return file;
  ctx.drawImage(bitmap, 0, 0, width, height);

  const blob: Blob | null = await new Promise((resolve) =>
    canvas.toBlob(resolve, "image/webp", quality)
  );
  if (!blob) return file;

  return new File([blob], file.name.replace(/\.\w+$/, ".webp"), { type: "image/webp" });
}

/**
 * Where a square crop sits in its photo: the crop's centre as a fraction of
 * the photo's width and height, and how far it is zoomed in (1 = the largest
 * square that fits).
 */
export type SquareCrop = { cx: number; cy: number; zoom: number };

export const CENTER_CROP: SquareCrop = { cx: 0.5, cy: 0.5, zoom: 1 };

/** Keeps the crop square inside the photo, whatever the drag or zoom asked for. */
export function clampCrop(crop: SquareCrop, width: number, height: number): SquareCrop {
  const zoom = Math.min(3, Math.max(1, crop.zoom));
  const side = Math.min(width, height) / zoom;
  const half = (extent: number) => side / 2 / extent;
  const clamp = (value: number, extent: number) =>
    Math.min(1 - half(extent), Math.max(half(extent), value));
  return { zoom, cx: clamp(crop.cx, width), cy: clamp(crop.cy, height) };
}

/**
 * Square-crops and re-encodes a photo. The catalogue shows every photo in a
 * square frame, so cropping here means the seller sees and chooses what the
 * buyer will see, instead of the grid deciding for them.
 */
export async function cropSquare(
  file: File,
  crop: SquareCrop = CENTER_CROP,
  maxSide = 1200,
  quality = 0.82
): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const { cx, cy, zoom } = clampCrop(crop, bitmap.width, bitmap.height);
  const side = Math.min(bitmap.width, bitmap.height) / zoom;
  const out = Math.round(Math.min(maxSide, side));

  const canvas = document.createElement("canvas");
  canvas.width = out;
  canvas.height = out;
  const ctx = canvas.getContext("2d");
  if (!ctx) return file;
  ctx.drawImage(
    bitmap,
    cx * bitmap.width - side / 2,
    cy * bitmap.height - side / 2,
    side,
    side,
    0,
    0,
    out,
    out
  );

  const blob: Blob | null = await new Promise((resolve) =>
    canvas.toBlob(resolve, "image/webp", quality)
  );
  if (!blob) return file;

  return new File([blob], file.name.replace(/\.\w+$/, ".webp"), { type: "image/webp" });
}
