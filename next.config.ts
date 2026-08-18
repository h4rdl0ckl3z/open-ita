import { SITE_CONFIG } from "@/lib/config";
import type { NextConfig } from "next";

/**
 * Gov Web 3.0 security headers (ETDA/DGA). HTTPS itself is enforced at the
 * hosting layer; these headers harden responses served by this app. The HSTS
 * header is inert over plain HTTP, so it is safe to ship during development.
 */
const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  // SAMEORIGIN (not DENY): still blocks clickjacking from other origins,
  // but allows the same-origin in-browser PDF viewer (PdfEmbed) to frame
  // disclosure documents on /ita/* — see docs/TOOLS.md.
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const IS_DEMO_MODE = SITE_CONFIG.isDemoMode

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  // The generated microservice client ships TypeScript source — let Next
  // transpile it during builds (see clients/open-ita in open-ita-eservices).
  // open-ita-client is vendored into node_modules by `bun run sync:client`
  // (real files — Windows junctions from file: deps break Turbopack).
  transpilePackages: ["open-ita-client"],
  // Demo mode → static export (`out/`) for host-anywhere demo deployments;
  // otherwise the self-contained Docker runner (`next build` emits
  // `.next/standalone` server.js, see Dockerfile).
  // Fixed deploy on Vercel
  // output: IS_DEMO_MODE ? "export" : "standalone",
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      // The PWA service worker must never be cached so updates propagate
      // quickly (see the Next.js PWA guide). The security headers above
      // still apply to /sw.js — only these keys are overridden.
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
        ],
      },
    ];
  },
};

export default nextConfig;
