import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { createClient } from "@/lib/supabase/server";

/** SVG so a printed QR stays crisp at any size — a bazaar sign is not 200px. */
export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("slug").eq("slug", slug).maybeSingle();
  if (!data) return NextResponse.json({ error: "not found" }, { status: 404 });

  const origin = new URL(request.url).origin;
  const svg = await QRCode.toString(`${origin}/toko/${data.slug}`, {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 2,
    color: { dark: "#18181B", light: "#FFFFFF" },
  });

  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Content-Disposition": `inline; filename="qr-${data.slug}.svg"`,
      "Cache-Control": "public, max-age=86400",
    },
  });
}
