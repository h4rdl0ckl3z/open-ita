import type { MetadataRoute } from "next";

import { defaultLocale } from "@/i18n/config";
import { SITE_CONFIG } from "@/lib/config";

/**
 * PWA web app manifest — served at /manifest.webmanifest and linked from the
 * root layout's <head> via metadata.manifest. Static: a single manifest serves
 * both locales and launches at the default locale.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: `${SITE_CONFIG.name} — ${SITE_CONFIG.orgShort.th}`,
    short_name: SITE_CONFIG.name,
    description: "พอร์ทัลความโปร่งใส องค์การบริหารส่วนตำบลทุ่งสุข (OpenITA)",
    start_url: `/${defaultLocale}`,
    scope: "/",
    display: "standalone",
    background_color: "#fbfaf7",
    theme_color: "#131f45",
    icons: [
      {
        src: "/icons/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
