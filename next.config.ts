import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
  },
  // The Arabic page is gone; old links and search results land on the German one.
  async redirects() {
    return [{ source: "/ar", destination: "/", permanent: true }, { source: "/grove.html", destination: "/grove", permanent: true }];
  },
  // Grove is a single file in public/; give it an address without ".html".
  async rewrites() {
    return [{ source: "/grove", destination: "/grove.html" }];
  },
  images: {
    qualities: [75, 92],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "static.wixstatic.com",
      },
    ],
  },
};

export default nextConfig;
