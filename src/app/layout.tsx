import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Providers } from "@/providers";
import "@/styles/globals.css";

/**
 * Locally bundled Cairo variable font (Arabic script) paired with
 * locally hosted CairoLatin subsets in globals.css.
 */
const cairo = localFont({
  src: "./fonts/cairo-arabic.woff2",
  weight: "200 1000",
  style: "normal",
  variable: "--font-cairo",
  display: "swap",
  adjustFontFallback: false,
  fallback: ["CairoLatin", "Tahoma", "Segoe UI", "Arial", "sans-serif"],
});

/**
 * Lightweight pre-paint theme script to prevent FOUC on initial render.
 * Priority: localStorage ("hk_public_theme") -> OS prefers-color-scheme -> Light fallback.
 */
const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem('hk_public_theme');var d=s==='dark'||(s!=='light'&&window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches);var r=document.documentElement;if(d){r.classList.add('dark');r.style.colorScheme='dark';}else{r.classList.remove('dark');r.style.colorScheme='light';}}catch(e){}})();`;

export const metadata: Metadata = {
  title: "دليل أسعار الأدوية والعناية في مصر | HK",
  description:
    "دليل عام سريع يعمل بدون إنترنت للبحث عن أسعار الأدوية ومستحضرات العناية والتجميل في مصر، ومعرفة المثائل والبدائل وحساب إجمالي الروشتة.",
  applicationName: "دليل أسعار الأدوية HK",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icons/icon-192x192.png", type: "image/png", sizes: "192x192" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "دليل الأدوية HK",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0F2942" },
    { media: "(prefers-color-scheme: dark)", color: "#0B1B2B" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body
        className={`${cairo.className} min-h-screen min-h-dvh bg-background text-text antialiased selection:bg-accent/25 selection:text-accent-ink`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
