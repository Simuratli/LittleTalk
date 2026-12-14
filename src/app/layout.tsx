import type { Metadata, Viewport } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import Link from "next/link";
import { ClientOnly } from "@/components/client-only";
import { AppEffects } from "@/components/layout/app-effects";
import { BottomNav } from "@/components/layout/bottom-nav";
import { OfflineIndicator } from "@/components/layout/offline-indicator";
import { SiteHeader } from "@/components/layout/site-header";
import { Toaster } from "@/components/ui/sonner";
import { INSTALL_CAPTURE_SCRIPT } from "@/features/pwa/install";
import { APPEARANCE_SCRIPT } from "@/features/settings/appearance";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin", "latin-ext"],
  axes: ["SOFT", "WONK", "opsz"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "LittleTalk — Real English for Real Moments",
    template: "%s · LittleTalk",
  },
  description:
    "Natural, everyday English phrases for parents who speak English with their little ones — with Azerbaijani translations and audio.",
  applicationName: "LittleTalk",
  keywords: ["English for parents", "toddler English", "parenting phrases", "Azerbaijani", "bilingual parenting"],
  appleWebApp: {
    capable: true,
    title: "LittleTalk",
    statusBarStyle: "default",
  },
  formatDetection: { telephone: false },
  icons: {
    icon: [
      { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAF8F4" },
    { media: "(prefers-color-scheme: dark)", color: "#1B1917" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${dmSans.variable} ${fraunces.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: APPEARANCE_SCRIPT + INSTALL_CAPTURE_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only z-50 rounded-full bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <AppEffects />
        <SiteHeader />
        <OfflineIndicator />
        <main id="main" className="flex-1 pb-28 md:pb-12">
          {children}
        </main>
        <footer className="hidden border-t border-border/70 md:block">
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-6 text-sm text-muted-foreground lg:px-8">
            <p>
              <span className="font-heading font-semibold text-foreground">LittleTalk</span> · Real English for Real
              Moments.
            </p>
            <nav aria-label="Footer" className="flex gap-5">
              <Link href="/settings#about" className="hover:text-foreground">
                About
              </Link>
              <Link href="/settings#privacy" className="hover:text-foreground">
                Privacy
              </Link>
              <Link href="/settings#install" className="hover:text-foreground">
                Install app
              </Link>
            </nav>
          </div>
        </footer>
        <BottomNav />
        <ClientOnly>
          <Toaster position="top-center" offset={72} mobileOffset={{ top: 64 }} />
        </ClientOnly>
      </body>
    </html>
  );
}
