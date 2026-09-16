import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { jakartaToday } from "@/lib/shop-hours";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const KINDS = new Set(["view", "wa"]);

// Rotating the salt with the date means a visitor's hash cannot be correlated
// across days, and the raw IP never lands in the database.
const SALT = "unloved-shop-events";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }

  const { shopId, kind } = (body ?? {}) as { shopId?: string; kind?: string };
  if (!shopId || !UUID.test(shopId) || !kind || !KINDS.has(kind)) {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }

  const day = jakartaToday();
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
  const ua = request.headers.get("user-agent") ?? "";
  const visitor = createHash("sha256")
    .update(`${ip}|${ua}|${day}|${SALT}`)
    .digest("hex")
    .slice(0, 32);

  const supabase = await createClient();
  // A missed count is not worth surfacing; the caller is a fire-and-forget beacon.
  await supabase.rpc("record_shop_event", { shop: shopId, visitor, event_kind: kind });

  return new NextResponse(null, { status: 204 });
}
