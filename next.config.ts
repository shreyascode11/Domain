import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The dev badge sat on top of the game's controls hint. Compile and
  // runtime errors are still shown.
  devIndicators: false,
  // Don't generate AGENTS.md / CLAUDE.md when an AI agent runs `next dev`.
  agentRules: false,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Nobody else may frame the game or the admin page (clickjacking).
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
