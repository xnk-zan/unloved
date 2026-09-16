// Sellers pick any colour they like, so readability cannot come from a curated
// list any more — it has to be computed.

const WARM_DARK = "#2D2A26";
const WARM_LIGHT = "#F5F0EA";

function channels(hex: string) {
  const h = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
}

export function relativeLuminance(hex: string) {
  const [r, g, b] = channels(hex).map((v) =>
    v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string) {
  const [x, y] = [relativeLuminance(a), relativeLuminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

export const AA_NORMAL = 4.5;

/**
 * Ink that stays readable on `bg` for any colour a seller can pick.
 *
 * The warm inks are tried first so most shops keep the house palette, but they
 * both fail against mid-tones — pure grey 50% reaches only ~3.6:1 either way.
 * Black and white are the fallback because the worst case across the entire
 * colour space is 4.58:1, which clears AA; nothing softer can promise that.
 */
export function readableInk(bg: string) {
  const candidates = [WARM_DARK, WARM_LIGHT, "#000000", "#FFFFFF"];
  const passing = candidates.find((ink) => contrastRatio(ink, bg) >= AA_NORMAL);
  if (passing) return passing;

  return candidates.reduce((best, ink) =>
    contrastRatio(ink, bg) > contrastRatio(best, bg) ? ink : best
  );
}

export function isValidHex(value: string) {
  return /^#[0-9a-fA-F]{6}$/.test(value);
}
