import type { MetadataRoute } from "next";

export const dynamic = "force-static";

/**
 * Web App Manifest for HK Public Drug & Cosmetics Price Guide PWA
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "دليل أسعار الأدوية والعناية في مصر | HK",
    short_name: "دليل الأدوية HK",
    description:
      "دليل عام لأسعار الأدوية ومستحضرات العناية والتجميل في مصر مع المثائل والبدائل وحاسبة الروشتة بدون إنترنت",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    dir: "rtl",
    lang: "ar",
    background_color: "#0B1B2B",
    theme_color: "#0F2942",
    icons: [
      {
        src: "/icons/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icons/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
