import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminDashboard from "@/components/admin-dashboard";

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

  const [{ count: activeCount }, { count: soldCount }, { count: reportCount }, { data: items }, { data: reports }] =
    await Promise.all([
      supabase.from("items").select("id", { count: "exact", head: true }).eq("status", "tersedia"),
      supabase.from("items").select("id", { count: "exact", head: true }).eq("status", "terjual"),
      supabase.from("reports").select("id", { count: "exact", head: true }).eq("status", "baru"),
      supabase.from("items").select("*").order("created_at", { ascending: false }).limit(50),
      supabase
        .from("reports")
        .select("*, items(nama_barang)")
        .order("created_at", { ascending: false })
        .limit(50),
    ]);

  return (
    <AdminDashboard
      stats={{ active: activeCount ?? 0, sold: soldCount ?? 0, reports: reportCount ?? 0 }}
      items={items ?? []}
      reports={reports ?? []}
    />
  );
}
