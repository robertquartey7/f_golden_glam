import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets the dev server accept requests proxied through a public tunnel
  // (e.g. `cloudflared tunnel --url`) instead of only localhost — otherwise
  // Next.js's dev-mode cross-origin check silently blocks RSC/client
  // navigation requests coming from a different host.
  allowedDevOrigins: ["*.trycloudflare.com"],
};

export default nextConfig;
