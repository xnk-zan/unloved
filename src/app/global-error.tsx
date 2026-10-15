"use client";

/**
 * This boundary replaces the root layout, so `globals.css` and its tokens are
 * never loaded here — the palette has to be restated inline. Only the OS
 * preference is honoured: the `data-theme` override lives in a layout script
 * that does not run on this page, and a whole blocking script is more machinery
 * than a page this rare deserves.
 *
 * The button keeps the light-theme primary pair in both themes: white on deep
 * rose passes AA against either background.
 */
const THEME_CSS = `
  :root {
    color-scheme: light;
    --bg: #F7F7F8;
    --ink: #18181B;
    --ink-muted: #6B6B73;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      color-scheme: dark;
      --bg: #0F0F11;
      --ink: #FAFAFA;
      --ink-muted: #A1A1AA;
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
              background: "#B5485A",
              color: "#FFFFFF",
              borderRadius: 10,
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
