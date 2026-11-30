import type { Metadata, Viewport } from "next";
import { Lilita_One, Fredoka, Nunito, JetBrains_Mono } from "next/font/google";
import "./globals.css";

// Title: chunky game-title lettering for the logo and big moments.
const title = Lilita_One({ variable: "--font-title-face", subsets: ["latin"], weight: "400" });
// Display: rounded and friendly, for headings and buttons.
const display = Fredoka({ variable: "--font-display-face", subsets: ["latin"], weight: ["500", "600", "700"] });
// Body and HUD labels.
const body = Nunito({ variable: "--font-body-face", subsets: ["latin"], weight: ["400", "600", "700", "800", "900"] });
// Code.
const mono = JetBrains_Mono({ variable: "--font-mono-face", subsets: ["latin"], weight: ["400", "500", "700"] });

export const metadata: Metadata = {
  title: "DOMAIN — learn to code by playing a real web page",
  description:
    "A free 3D platformer where every level is a real web page. Fix the HTML, CSS and JavaScript and the ground rearranges under your feet — 120 bite-sized lessons.",
};

export const viewport: Viewport = {
  themeColor: "#121130",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${title.variable} ${display.variable} ${body.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
