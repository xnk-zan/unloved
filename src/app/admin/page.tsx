import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import AdminDashboard, { type AdminUser } from "@/components/admin-dashboard";
import type { Item, Report } from "@/lib/types";

export const metadata: Metadata = {
  title: "Panel Admin",
  robots: { index: false },
};

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?next=/admin");

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .single();

  if (!profile?.is_admin) redirect("/");

  const [
    { count: activeCount },
    { count: soldCount },
    { count: reportCount },
    { data: items },
    { data: reports },
    { data: users },
  ] = await Promise.all([
    // Counts are the sell-side marketplace only; want-to-buy posts are a
    // separate concept and the item list below still shows both for moderation.
    supabase
      .from("items")
      .select("id", { count: "exact", head: true })
      .eq("status", "tersedia")
      .eq("kind", "jual"),
    supabase
      .from("items")
      .select("id", { count: "exact", head: true })
      .eq("status", "terjual")
      .eq("kind", "jual"),
    supabase.from("reports").select("id", { count: "exact", head: true }).eq("status", "baru"),
    supabase.from("items").select("*").order("created_at", { ascending: false }).limit(50),
    supabase
      .from("reports")
      .select("*, items(nama_barang)")
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("profiles")
      .select("id, nama, slug, email_verified_at, is_admin, is_suspended, created_at")
      .order("created_at", { ascending: false })
      .limit(200),
  ]);

  return (
    <AdminDashboard
      currentUserId={user.id}
      stats={{ active: activeCount ?? 0, sold: soldCount ?? 0, reports: reportCount ?? 0 }}
      items={(items as Item[]) ?? []}
      reports={(reports as Report[]) ?? []}
      users={(users as AdminUser[]) ?? []}
    />
  );
}
