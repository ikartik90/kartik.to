import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "@/lib/env";
import { Analytics } from "@/components/analytics";
import { ContentSyncProvider } from "@/components/content-sync-provider";
import { Header } from "@/components/header";
import { KeyboardFocusProvider } from "@/components/keyboard-focus-provider";
import { IosFocusZoomGuard } from "@/components/ios-focus-zoom-guard";
import { SiteStyles } from "@/components/site-styles";
import { AdminLoginBootstrap } from "@/components/admin-login-bootstrap";
import { CommandPalette } from "@/components/command-palette";
import { AUTHOR, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE } from "@/data/site";
import { siteCard } from "@/lib/post-metadata";
import { SITE_URL } from "@/lib/site-url";
import { LOOK_SCRIPT } from "@/utils/look";
import { PALETTE_INTENT_SCRIPT } from "@/utils/palette-intent";
import { PROJECT_INTENT_SCRIPT } from "@/utils/project-intent";
import { SHADER_STYLES_SCRIPT } from "@/utils/shader-styles";

// Not preloaded: only the current look asks for it.
const switzer = localFont({
  src: "../../public/fonts/Switzer-Variable.woff2",
  variable: "--font-switzer",
  display: "swap",
  preload: false,
});

// Not preloaded: the pages that open on code preload their own (code-font.ts).
const jetbrainsMono = localFont({
  src: "../../public/fonts/JetBrainsMono-Regular.woff2",
  variable: "--font-jetbrains-mono",
  display: "swap",
  preload: false,
});

const overusedGrotesk = localFont({
  src: "../../public/fonts/OverusedGrotesk-Variable.woff2",
  variable: "--font-overused-grotesk",
  weight: "200 900",
  display: "swap",
});

// Not preloaded: the two files are 580KB.
const ebGaramond = localFont({
  src: [
    {
      path: "../../public/fonts/EBGaramond-Variable.woff2",
      weight: "400 800",
      style: "normal",
    },
    {
      path: "../../public/fonts/EBGaramond-Italic-Variable.woff2",
      weight: "400 800",
      style: "italic",
    },
  ],
  variable: "--font-eb-garamond",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  // Without a base, Next drops relative og:image / og:url entirely.
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s — ${AUTHOR.name}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: AUTHOR.name, url: SITE_URL }],
  creator: AUTHOR.name,
  publisher: AUTHOR.name,
  ...siteCard(SITE_DESCRIPTION),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-look="newline"
      className={`${switzer.variable} ${jetbrainsMono.variable} ${overusedGrotesk.variable} ${ebGaramond.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Raw inline script: next/script's beforeInteractive runs too late to prevent a flash of the other look. */}
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: LOOK_SCRIPT }}
        />
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: SHADER_STYLES_SCRIPT }}
        />
        {/* Records a ⌘K pressed before hydration; the palette collects it on mount. */}
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: PALETTE_INTENT_SCRIPT }}
        />
        {/* Holds a project's card pressed before hydration; the homepage's projects collect it on mount. */}
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: PROJECT_INTENT_SCRIPT }}
        />
      </head>
      <body>
        <ContentSyncProvider />
        <KeyboardFocusProvider />
        <IosFocusZoomGuard />
        <AdminLoginBootstrap />
        <CommandPalette />
        <Header />
        {children}
        <Analytics />
        <SiteStyles />
      </body>
    </html>
  );
}
