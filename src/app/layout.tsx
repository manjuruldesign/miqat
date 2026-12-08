import type { Metadata } from "next";
import localFont from "next/font/local";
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

export async function generateMetadata(): Promise<Metadata> {
  const img = await sharingImageFor();
  return {
    metadataBase: new URL("https://miqat.bd"),
    title: "MIQAT — Islamic Lifestyle, Thoughtfully Curated.",
    description: "MIQAT is a Bangladesh-based Islamic lifestyle brand.",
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
    <html lang="en" className={`h-full antialiased ${googleSansFlex.variable}`}>
      <body className="min-h-full flex flex-col font-sans">
        <StoreConfigProvider value={storeConfig}>{children}</StoreConfigProvider>
      </body>
    </html>
  );
}
