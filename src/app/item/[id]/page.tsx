import { notFound, permanentRedirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Items moved to a short shareable address; links shared before that stay alive.
export default async function ItemRedirect({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("items").select("short_code").eq("id", id).maybeSingle();

  if (!data?.short_code) notFound();
  permanentRedirect(`/u/${data.short_code}`);
}
