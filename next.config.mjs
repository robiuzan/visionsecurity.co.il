/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Shared hub package (@ishub/site-kit) ships raw TS; Next must transpile it.
  transpilePackages: ["@ishub/site-kit"],
  // Static export for Cloudflare Pages — produces a self-contained ./out folder
  // (matches gagoline.co.il / thermoleak.co.il). No Node server, no API routes.
  output: "export",
  trailingSlash: true,
  images: {
    // Required for static export (no on-demand image optimizer).
    unoptimized: true,
  },
  eslint: {
    ignoreDuringBuilds: false,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
};

export default nextConfig;
