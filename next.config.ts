import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // The CV preview shows this PDF in a frame on our own pages.
      { source: "/api/resume", headers: [{ key: "X-Frame-Options", value: "SAMEORIGIN" }] },
    ];
  },
  images: {
    // Uploaded photos/covers/avatars live on Cloudinary; next/image refuses
    // to optimize remote images unless the host is explicitly allow-listed.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
};

export default nextConfig;
