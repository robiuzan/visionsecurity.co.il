import type { Metadata, Viewport } from "next";
import { ogImageMeta } from "@ishub/site-kit";
import { fontVariables } from "@/lib/fonts";
import { NATIONWIDE_LINE, SITE, manifest, trustFactText } from "@/lib/site";
import { localBusinessJsonLd } from "@/lib/structured-data";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { StickyContact } from "@/components/layout/StickyContact";
import { JsonLd } from "@/components/ui/JsonLd";
import { gtmHeadSnippet, gtmNoScriptSrc } from "@ishub/site-kit/analytics";
import { LiveDialogs, LiveHead, LiveTopBar } from "@/components/live/Live";
import "./globals.css";
import "@/lib/live/live-core.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} | התקנת מצלמות אבטחה, אזעקה וליווי פרויקטים בבנייה`,
    template: `%s | ${SITE.name}`,
  },
  // The default for any page without its own (today only the noindex 404): 147 characters, inside
  // keyword-map.md §5's 140–160, so recheck the length if a part changes. Every fact comes from
  // lib/site.ts: the specialisation (business-facts §A), nationwide only by arrangement (§K) and
  // the phone.
  description: `${SITE.name} — התקנת מצלמות אבטחה, מערכות אזעקה, אינטרקום ובקרת כניסה. ${trustFactText("low-voltage")}, מחיר הוגן ו${NATIONWIDE_LINE}. חייגו ${SITE.phone}.`,
  alternates: { canonical: "/" },
  formatDetection: { telephone: true },
  verification: {
    google: "PMpmAyHLAucuVxiQj1ozmTA8DJZLM7gWhUr3ShQyjqI",
  },
  keywords: [
    "מצלמות אבטחה",
    "התקנת מצלמות אבטחה",
    "מערכות אזעקה",
    "אינטרקום",
    "בקרת כניסה",
    "מתח נמוך",
    "אבטחה לבנייה",
    "וויז'ן סקיוריטי",
  ],
  openGraph: {
    images: ogImageMeta(manifest.images),
    type: "website",
    locale: "he_IL",
    siteName: SITE.name,
    url: SITE.url,
    title: `${SITE.name} | אבטחה שמתוכננת נכון — מהיסודות`,
    description: "מצלמות אבטחה, אזעקה, אינטרקום ובקרת כניסה — עם ליווי אישי מהתכנון ועד ההתקנה.",
  },
};

export const viewport: Viewport = {
  themeColor: "#0A2540",
  width: "device-width",
  initialScale: 1,
};

/** Shared GTM loader — inert (renders nothing) until analytics.gtmId is set in the manifest. */
const gtmHead = gtmHeadSnippet(manifest.analytics?.gtmId);
const gtmNoScript = gtmNoScriptSrc(manifest.analytics?.gtmId);

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang={SITE.languageCode}
      dir={SITE.dir}
      className={fontVariables}
      // the live head scripts set data-live* on <html> before hydration
      suppressHydrationWarning
    >
      <head>
        {/* The live surfaces pick the line before first paint — first in <head>. */}
        <LiveHead />
        {manifest.images?.mediaHost && (
          <link rel="preconnect" href={`https://${manifest.images.mediaHost}`} crossOrigin="" />
        )}
      </head>
      <body className="flex min-h-screen flex-col bg-white font-body text-primary antialiased">
        {gtmNoScript && (
          <noscript>
            <iframe
              src={gtmNoScript}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
              title="gtm"
            />
          </noscript>
        )}
        {gtmHead && <script id="gtm-init" dangerouslySetInnerHTML={{ __html: gtmHead }} />}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-white"
        >
          דלג לתוכן הראשי
        </a>
        {/* The announcement bar (fleet live-kit): after the skip link, before the sticky header — it scrolls away. */}
        <LiveTopBar />
        <Navbar />
        <main id="main" className="flex-1 pb-16 lg:pb-0">
          {children}
        </main>
        <Footer />
        <StickyContact />
        <JsonLd data={localBusinessJsonLd()} />
        {/* The seasonal card — closed <dialog>s, opened by /assets/live.js. Last in <body>. */}
        <LiveDialogs />
      </body>
    </html>
  );
}
