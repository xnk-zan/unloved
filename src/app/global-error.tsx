"use client";

/**
 * This boundary replaces the root layout, so `globals.css` and its tokens are
 * never loaded here — the palette has to be restated inline. Only the OS
 * preference is honoured: the `data-theme` override lives in a layout script
 * that does not run on this page, and a whole blocking script is more machinery
 * than a page this rare deserves.
 *
 * `primary` and `on-primary` do not invert between themes (DESIGN.md), so the
 * button keeps one pair of colours in both.
 */
const THEME_CSS = `
  :root {
    color-scheme: light;
    --bg: #FFFBF8;
    --ink: #2D2A26;
    --ink-muted: #6B6560;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      color-scheme: dark;
      --bg: #14120F;
      --ink: #F5F0EA;
      --ink-muted: #A8A099;
    }
  }
`;

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="id">
      <head>
        <style dangerouslySetInnerHTML={{ __html: THEME_CSS }} />
      </head>
      <body
        className="min-h-screen flex items-center justify-center font-sans px-4"
        style={{ background: "var(--bg)", color: "var(--ink)" }}
      >
        <div className="max-w-sm text-center">
          <h1 className="text-xl font-semibold mb-2">Ada yang salah</h1>
          <p className="text-sm mb-4" style={{ color: "var(--ink-muted)" }}>
            Terjadi kesalahan tak terduga. Coba muat ulang halaman.
          </p>
          <button
            onClick={reset}
            className="font-semibold px-5 py-2.5"
            style={{
              background: "#E8B4B8",
              color: "#2D2A26",
              borderRadius: 12,
              minHeight: 44,
            }}
          >
            Coba Lagi
          </button>
        </div>
      </body>
    </html>
  );
}
