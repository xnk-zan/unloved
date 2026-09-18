import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "UnLoved — Marketplace Mahasiswa Unsoed",
    short_name: "UnLoved",
    description:
      "Katalog barang preloved & karya PMW civitas akademika Unsoed. Deal langsung via WhatsApp.",
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#FFFBF8",
    theme_color: "#FFFBF8",
    lang: "id",
    categories: ["shopping", "lifestyle"],
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    // Android surfaces these on a long-press of the home screen icon; iOS ignores them.
    shortcuts: [
      { name: "Jual Barang", short_name: "Jual", url: "/jual" },
      { name: "Toko Saya", short_name: "Toko", url: "/profil" },
    ],
  };
}
