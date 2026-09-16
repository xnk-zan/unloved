import { notFound, permanentRedirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Shops moved to a shareable slug address; links shared before that stay alive.
export default async function PenjualRedirect({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("slug").eq("id", id).maybeSingle();

  if (!data?.slug) notFound();
  permanentRedirect(`/toko/${data.slug}`);
}
