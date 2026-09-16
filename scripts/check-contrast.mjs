// Run: node scripts/check-contrast.mjs
// Mirrors src/lib/contrast.ts. Sellers can pick any colour, so the guarantee
// "ink stays readable" has to hold across the whole colour space, not just the
// handful of shades anyone thought to try by eye.
import assert from "node:assert/strict";

const WARM_DARK = "#2D2A26";
const WARM_LIGHT = "#F5F0EA";
const AA_NORMAL = 4.5;

const channels = (hex) =>
  [0, 2, 4].map((i) => parseInt(hex.replace("#", "").slice(i, i + 2), 16) / 255);

function relativeLuminance(hex) {
  const [r, g, b] = channels(hex).map((v) =>
    v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(a, b) {
  const [x, y] = [relativeLuminance(a), relativeLuminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

function readableInk(bg) {
  const candidates = [WARM_DARK, WARM_LIGHT, "#000000", "#FFFFFF"];
  const passing = candidates.find((ink) => contrastRatio(ink, bg) >= AA_NORMAL);
  if (passing) return passing;
  return candidates.reduce((best, ink) =>
    contrastRatio(ink, bg) > contrastRatio(best, bg) ? ink : best
  );
}

const hex = (r, g, b) =>
  "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");

// known values, so a broken luminance formula fails loudly rather than drifting
assert.ok(Math.abs(contrastRatio("#000000", "#FFFFFF") - 21) < 0.01, "black/white must be 21:1");
assert.ok(Math.abs(relativeLuminance("#FFFFFF") - 1) < 1e-9);
assert.ok(Math.abs(relativeLuminance("#000000")) < 1e-9);

// the whole colour space at a coarse step, plus every pure grey
let worst = { ratio: Infinity, bg: null };
let checked = 0;
for (let r = 0; r <= 255; r += 15) {
  for (let g = 0; g <= 255; g += 15) {
    for (let b = 0; b <= 255; b += 15) {
      const bg = hex(r, g, b);
      const ratio = contrastRatio(readableInk(bg), bg);
      if (ratio < worst.ratio) worst = { ratio, bg };
      checked++;
    }
  }
}
for (let v = 0; v <= 255; v++) {
  const bg = hex(v, v, v);
  const ratio = contrastRatio(readableInk(bg), bg);
  if (ratio < worst.ratio) worst = { ratio, bg };
  checked++;
}

assert.ok(
  worst.ratio >= AA_NORMAL,
  `worst case ${worst.ratio.toFixed(2)}:1 on ${worst.bg} is below AA ${AA_NORMAL}`
);

// the warm inks must actually get used, or we have silently gone black/white
const warmUsed = ["#E8B4B8", "#B8D8C8", "#1E1B17", "#14120F"].every((bg) =>
  [WARM_DARK, WARM_LIGHT].includes(readableInk(bg))
);
assert.ok(warmUsed, "house colours should still receive the warm ink");

console.log(
  `contrast: ${checked} colours checked, worst ${worst.ratio.toFixed(2)}:1 on ${worst.bg}`
);
