import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// Stand-in for the brand font. next/font self-hosts it, preloads it, and builds a
// size-matched fallback (adjustFontFallback), so the swap doesn't change line heights.
// display "optional": if the font misses first paint, this view keeps the fallback.
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "optional",
  variable: "--font-brand",
});

export const metadata: Metadata = {
  title: "Pegasus 43 · Black/White-Volt",
  description:
    "Nike Pegasus 43 in Black/White-Volt, $140. Phone product page with a steady size grid.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
