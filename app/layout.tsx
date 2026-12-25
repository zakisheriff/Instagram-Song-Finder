import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Figtree } from "next/font/google";
import { MARK_INSTALLED_APP } from "@/lib/app-view";
import { site } from "@/lib/site";
import "@zakisheriff/liquid-glass/styles.css";
import "./globals.css";

/** Open display face standing in for the reference's proprietary headline font. */
const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-figtree",
});

/**
 * The glass tab bar draws its lens with WebGL. Without a graphics chip (virtual
 * machines, page-speed tests) preparing it freezes the page for many seconds,
 * so WebGL is refused there and the glass falls back to its CSS version.
 */
const HARDWARE_WEBGL_ONLY =
  '(function(P){var get=P.getContext;P.getContext=function(type){var gl=get.apply(this,arguments);if(!gl||!/webgl/.test(type))return gl;var info=gl.getExtension("WEBGL_debug_renderer_info");var name=String(gl.getParameter(info?info.UNMASKED_RENDERER_WEBGL:gl.RENDERER));if(!/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name))return gl;var lose=gl.getExtension("WEBGL_lose_context");if(lose)lose.loseContext();return null}})(HTMLCanvasElement.prototype)';

/**
 * Runs before the page's own code, because the browser can offer installing
 * very early. Used in hooks/useInstallApp.ts.
 */
const CATCH_INSTALL_EVENT =
  'addEventListener("beforeinstallprompt",function(e){window.installEvent=e;dispatchEvent(new Event("installchange"))})';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s – ${site.name} by ${site.publisher.name}` },
  description: site.description,
  applicationName: site.name,
  keywords: [...site.keywords],
  authors: [{ name: site.publisher.name, url: site.publisher.url }],
  creator: site.publisher.name,
  publisher: site.publisher.name,
  category: "music",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: site.name,
    title: site.title,
    description: site.description,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  formatDetection: { telephone: false, email: false, address: false },
  appleWebApp: { capable: true, title: site.shortName, statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // The first script below adds attributes to <html> before React starts.
    <html lang={site.locale} className={figtree.variable} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: MARK_INSTALLED_APP }} />
        <script dangerouslySetInnerHTML={{ __html: HARDWARE_WEBGL_ONLY }} />
        <script dangerouslySetInnerHTML={{ __html: CATCH_INSTALL_EVENT }} />
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
