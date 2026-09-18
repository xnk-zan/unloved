import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/pengaturan", "/api/", "/auth/"],
    },
    sitemap: "https://unloved.cloud/sitemap.xml",
  };
}
