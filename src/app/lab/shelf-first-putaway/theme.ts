import { Inter, Roboto } from "next/font/google";

// Imported by page.tsx only: next/font can't load under Vitest.

export const inter = Inter({ subsets: ["latin"], variable: "--font-gs", display: "swap" });

export const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-gs-android",
  display: "swap",
});
