import type { NextConfig } from "next";

/** jim-aiir-backend origin (no path). Server-side only: the browser reaches it through the rewrites below. */
const apiUrl = (process.env.API_URL ?? "http://localhost:4000").replace(/\/$/, "");

// A hosted build (Vercel sets VERCEL=1) can't proxy to localhost.
if (process.env.VERCEL && /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(apiUrl)) {
  throw new Error(
    `API_URL is ${process.env.API_URL ? `"${process.env.API_URL}"` : "not set"}. Set API_URL (the public URL of jim-aiir-backend) ` +
      "in Vercel → Project → Settings → Environment Variables, then redeploy.",
  );
}

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Same CSS pipeline as the storefront.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // The browser talks to the API through this app, so the API's HttpOnly session
  // cookies are first-party (browsers block them cross-site, e.g. vercel.app -> herokuapp.com).
  async rewrites() {
    return [
      { source: "/api/v1/:path*", destination: `${apiUrl}/api/v1/:path*` },
      { source: "/uploads/:path*", destination: `${apiUrl}/uploads/:path*` },
    ];
  },
  // The admin is private: never let it be indexed or framed.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "same-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
