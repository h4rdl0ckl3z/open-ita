import type { NextConfig } from "next";

/**
 * Gov Web 3.0 security headers (ETDA/DGA). HTTPS itself is enforced at the
 * hosting layer; these headers harden responses served by this app. The HSTS
 * header is inert over plain HTTP, so it is safe to ship during development.
 */
const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
  allowedDevOrigins: ['192.168.1.101'],
};

export default nextConfig;
