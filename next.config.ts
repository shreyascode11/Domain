import type { NextConfig } from "next";

const dev = process.env.NODE_ENV !== "production";

/*
 * Content Security Policy. The world is built in a same-origin srcdoc iframe
 * that inherits this policy, so it is also the fence around learners' code:
 * scripts may run (lessons need eval for the JS tab), but nothing may send
 * data to another site. The one outside host is jsDelivr, where the 3D text
 * renderer (troika, via drei <Text>) loads its font data.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self' https://cdn.jsdelivr.net${dev ? " ws: wss:" : ""}`,
  "worker-src 'self' blob:",
  "media-src 'self' data: blob:",
  "frame-src 'self' blob: data:",
  "object-src 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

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
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
