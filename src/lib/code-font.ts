import localFont from "next/font/local";

// The code face again, preloaded, for the pages that open on code: the layout's preload would be on every page. The
// code text styles take it over the layout's wherever its class is.
export const codeFont = localFont({
  src: "../../public/fonts/JetBrainsMono-Regular.woff2",
  variable: "--font-code",
  display: "swap",
});
