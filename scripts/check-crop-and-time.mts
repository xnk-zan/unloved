// Run: node scripts/check-crop-and-time.mts
// Guards the two bits of arithmetic behind every catalogue card: the square
// photo crop (a wrong clamp shows empty canvas at the photo's edge) and the
// "2 jam lalu" label (a wrong boundary says "baru saja" for a week-old item).
import assert from "node:assert/strict";
import { clampCrop } from "../src/lib/compress-image.ts";
import { timeAgo } from "../src/lib/format.ts";

// Landscape 2000x1000 at zoom 1: the square is 1000 wide, so its centre can
// travel a quarter of the width either side of the middle, and not at all
// vertically.
assert.deepEqual(clampCrop({ cx: 0, cy: 0, zoom: 1 }, 2000, 1000), { cx: 0.25, cy: 0.5, zoom: 1 });
assert.deepEqual(clampCrop({ cx: 1, cy: 1, zoom: 1 }, 2000, 1000), { cx: 0.75, cy: 0.5, zoom: 1 });

// Zoom 2 halves the square (500px), widening the travel; zoom is capped at 3
// and floored at 1.
assert.deepEqual(clampCrop({ cx: 0, cy: 0, zoom: 2 }, 2000, 1000), { cx: 0.125, cy: 0.25, zoom: 2 });
assert.equal(clampCrop({ cx: 0.5, cy: 0.5, zoom: 9 }, 1000, 1000).zoom, 3);
assert.equal(clampCrop({ cx: 0.5, cy: 0.5, zoom: 0 }, 1000, 1000).zoom, 1);

const now = Date.parse("2026-10-15T12:00:00Z");
const ago = (seconds: number) => timeAgo(new Date(now - seconds * 1000).toISOString(), now);
assert.equal(ago(30), "baru saja");
assert.equal(ago(60), "1 menit lalu");
assert.equal(ago(59 * 60), "59 menit lalu");
assert.equal(ago(2 * 3600), "2 jam lalu");
assert.equal(ago(6 * 86400), "6 hari lalu");
assert.equal(ago(7 * 86400), "1 minggu lalu");
assert.equal(ago(45 * 86400), "1 bulan lalu");
assert.equal(ago(400 * 86400), "1 tahun lalu");
// A clock running slightly ahead of the server must not produce "-1 menit".
assert.equal(timeAgo(new Date(now + 5000).toISOString(), now), "baru saja");

console.log("crop and time: all checks passed");
