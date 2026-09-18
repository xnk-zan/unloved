import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";

const BASE_URL = "https://unloved.cloud";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = await createClient();

  const [{ data: items }, { data: shops }] = await Promise.all([
    supabase
      .from("items")
      .select("short_code, kind, status, created_at")
      .eq("status", "tersedia")
      .eq("kind", "jual"),
    supabase.from("profiles").select("slug, created_at").eq("is_suspended", false),
  ]);

  const itemEntries: MetadataRoute.Sitemap = (items ?? []).map((item) => ({
    url: `${BASE_URL}/u/${item.short_code}`,
    lastModified: item.created_at,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const shopEntries: MetadataRoute.Sitemap = (shops ?? []).map((shop) => ({
    url: `${BASE_URL}/toko/${shop.slug}`,
    lastModified: shop.created_at,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  return [
    { url: BASE_URL, changeFrequency: "daily", priority: 1 },
    { url: `${BASE_URL}/cari`, changeFrequency: "daily", priority: 0.5 },
    { url: `${BASE_URL}/dicari`, changeFrequency: "daily", priority: 0.6 },
    { url: `${BASE_URL}/tentang`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${BASE_URL}/landingpage`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE_URL}/install`, changeFrequency: "monthly", priority: 0.4 },
    ...itemEntries,
    ...shopEntries,
  ];
}
