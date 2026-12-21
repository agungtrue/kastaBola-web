import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard/", "/auth/", "/checkout/", "/api/"],
    },
    sitemap: "https://kastabola.id/sitemap.xml",
  };
}