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
import { ThemeProvider } from "@/components/theme-provider";
import { AUTHOR, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE } from "@/data/site";
import { siteCard } from "@/lib/post-metadata";
import { SITE_URL } from "@/lib/site-url";
import { PALETTE_INTENT_SCRIPT } from "@/utils/palette-intent";
import { PROJECT_INTENT_SCRIPT } from "@/utils/project-intent";

const switzer = localFont({
  src: "../../public/fonts/Switzer-Variable.woff2",
  variable: "--font-switzer",
  display: "swap",
});

const jetbrainsMono = localFont({
  src: "../../public/fonts/JetBrainsMono-Regular.woff2",
  variable: "--font-jetbrains-mono",
  display: "swap",
});

// Newline's typefaces, not preloaded: only its look asks for them.
const overusedGrotesk = localFont({
  src: "../../public/fonts/OverusedGrotesk-Variable.woff2",
  variable: "--font-overused-grotesk",
  weight: "200 900",
  display: "swap",
  preload: false,
});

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

// Sets data-theme from the persisted mode before first paint.
const themeScript = `(function(){try{var s=localStorage.getItem('theme');var m=s?JSON.parse(s).state?.mode:'system';var t=m==='dark'?'dark':m==='light'?'light':window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.setAttribute('data-theme',t)}catch(e){}})()`;

// Puts Newline's look on from `?look=newline` before first paint, kept for the tab until `?look=current`.
const lookScript = `(function(){try{var l=new URLSearchParams(location.search).get('look');if(l)sessionStorage.setItem('look',l);if((l||sessionStorage.getItem('look'))==='newline')document.documentElement.setAttribute('data-look','newline')}catch(e){}})()`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${switzer.variable} ${jetbrainsMono.variable} ${overusedGrotesk.variable} ${ebGaramond.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Raw inline script: next/script's beforeInteractive runs too late to prevent a theme flash. */}
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: themeScript }}
        />
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: lookScript }}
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
        <ThemeProvider />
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
