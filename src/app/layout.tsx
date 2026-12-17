import type { Metadata } from "next";
import localFont from "next/font/local";
import { Anek_Bangla, Baloo_Da_2, Unbounded } from "next/font/google";
import "./globals.css";
import { getStoreConfigCached } from "@/lib/settings/store";
import { sharingImageFor } from "@/lib/content/store";
import { StoreConfigProvider } from "@/components/storefront/store-config";
import { sslConfig } from "@/lib/payments/sslcommerz";

// Google Sans Flex — variable font (ROND, opsz, slnt, wdth, wght axes),
// self-hosted from the licensed file under src/fonts. Replaces the earlier
// system-font fallback noted in globals.css.
const googleSansFlex = localFont({
  src: "../fonts/GoogleSansFlex-Variable.ttf",
  variable: "--font-google-sans-flex",
  display: "swap",
  weight: "100 900",
});

// Google Sans Flex has no Bangla glyphs, so Bangla text falls through to Baloo Da 2
// (Latin text, prices and the MIQAT name keep Google Sans Flex).
const balooDa = Baloo_Da_2({
  subsets: ["bengali"],
  weight: ["400", "500", "600"],
  variable: "--font-bangla",
  display: "swap",
});

// DEMO (Unbounded font): bold, wide headings in Latin. Unbounded has no Bangla, so Bangla headings use
// Anek Bangla, set wide (its wdth axis) to sit beside it. Body text stays Google Sans Flex + Baloo Da 2.
const unbounded = Unbounded({ subsets: ["latin"], variable: "--font-unbounded", display: "swap" });
const anekBangla = Anek_Bangla({ subsets: ["bengali"], axes: ["wdth"], variable: "--font-anek-bangla", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const img = await sharingImageFor();
  return {
    metadataBase: new URL("https://miqat.bd"),
    title: "MIQAT | Genuine watches, chosen with care",
    description: "A curated store of genuine watches. Cash on delivery all over Bangladesh.",
    // Default link-preview image from Content → Social sharing. No og:title here, so pages
    // without their own sharing tags fall back to their <title>.
    openGraph: {
      type: "website",
      siteName: "MIQAT",
      locale: "bn_BD",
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
        <StoreConfigProvider value={storeConfig}>{children}</StoreConfigProvider>
      </body>
    </html>
  );
}
