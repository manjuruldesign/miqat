import type { Metadata } from "next";
import { Anek_Bangla, Baloo_Da_2, Google_Sans_Flex, Unbounded } from "next/font/google";
import "./globals.css";
import { getStoreConfigCached } from "@/lib/settings/store";
import { sharingImageFor } from "@/lib/content/store";
import { StoreConfigProvider } from "@/components/storefront/store-config";
import { sslConfig } from "@/lib/payments/sslcommerz";
import { JsonLd, siteJsonLd } from "@/lib/seo/json-ld";

// Google Sans Flex from Google Fonts, Latin letters only, as small WOFF2 files (was a 3.9 MB
// self-hosted TTF on every page). Weight and optical size axes, the only ones the site uses.
const googleSansFlex = Google_Sans_Flex({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-google-sans-flex",
  display: "swap",
});

// Google Sans Flex has no Bangla glyphs, so Bangla text falls through to Baloo Da 2
// (Latin text, prices and the MIQAT name keep Google Sans Flex).
const balooDa = Baloo_Da_2({
  subsets: ["bengali"],
  weight: ["400", "500", "600"],
  variable: "--font-bangla",
  display: "swap",
  // The storefront is English; the Bangla files load only when a page shows Bangla text.
  preload: false,
});

// DEMO (Unbounded font): bold, wide headings in Latin. Unbounded has no Bangla, so Bangla headings use
// Anek Bangla, set wide (its wdth axis) to sit beside it. Body text stays Google Sans Flex + Baloo Da 2.
const unbounded = Unbounded({ subsets: ["latin"], variable: "--font-unbounded", display: "swap" });
const anekBangla = Anek_Bangla({ subsets: ["bengali"], axes: ["wdth"], variable: "--font-anek-bangla", display: "swap", preload: false });

export async function generateMetadata(): Promise<Metadata> {
  const img = await sharingImageFor();
  return {
    metadataBase: new URL("https://miqat.bd"),
    title: "MIQAT | Genuine watches, chosen with care",
    description: "A curated store of genuine brand watches, checked by hand. Cash on delivery all over Bangladesh.",
    applicationName: "MIQAT",
    // Default link-preview image from Content → Social sharing. No og:title here, so pages
    // without their own sharing tags fall back to their <title>.
    openGraph: {
      type: "website",
      siteName: "MIQAT",
      locale: "en_BD",
      images: img ? [{ url: img.image_url, alt: img.image_alt }] : undefined,
    },
    twitter: { card: img ? "summary_large_image" : "summary", images: img ? [img.image_url] : undefined },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const cached = await getStoreConfigCached();
  // Online payment shows at checkout only when it's switched on and the gateway credentials are on the server.
  const online = cached.payments.online;
  const storeConfig = { ...cached, payments: { ...cached.payments, online: { ...online, enabled: !!online?.enabled && sslConfig().configured } } };
  return (
    <html lang="en" className={`h-full antialiased ${googleSansFlex.variable} ${balooDa.variable} ${unbounded.variable} ${anekBangla.variable}`}>
      <body className="min-h-full flex flex-col font-sans">
        <JsonLd data={siteJsonLd(cached.business)} />
        <StoreConfigProvider value={storeConfig}>{children}</StoreConfigProvider>
      </body>
    </html>
  );
}
