import localFont from "next/font/local";

// Self-hosted so the landing page builds without reaching Google Fonts.
// Licence: ./fonts/OFL.txt
export const schibsted = localFont({
  src: "./fonts/schibsted-grotesk.woff2",
  weight: "400 900",
  variable: "--font-landing",
  display: "swap",
  adjustFontFallback: false,
});

// The rupee sign lives in the latin-ext file; this subset holds only that glyph.
export const schibstedRupee = localFont({
  src: "./fonts/schibsted-grotesk-rupee.woff2",
  weight: "400 900",
  variable: "--font-landing-rupee",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});
