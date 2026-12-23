import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "KastaBola — Authentic Football Ecosystem",
    short_name: "KastaBola",
    description:
      "Platform manajemen turnamen, tim, statistik pemain, dan live matchday KastaBola.",
    start_url: "/",
    display: "standalone",
    background_color: "#09090b",
    theme_color: "#09090b",
    icons: [
      {
        src: "/kb_logo.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/kb_logo.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}