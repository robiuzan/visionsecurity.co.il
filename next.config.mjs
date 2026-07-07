/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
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
