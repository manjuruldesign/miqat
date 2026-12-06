import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { getStoreConfigCached } from "@/lib/settings/store";
import { StoreConfigProvider } from "@/components/storefront/store-config";

// Google Sans Flex — variable font (ROND, opsz, slnt, wdth, wght axes),
// self-hosted from the licensed file under src/fonts. Replaces the earlier
// system-font fallback noted in globals.css.
const googleSansFlex = localFont({
  src: "../fonts/GoogleSansFlex-Variable.ttf",
  variable: "--font-google-sans-flex",
  display: "swap",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "MIQAT — Islamic Lifestyle, Thoughtfully Curated.",
  description: "MIQAT is a Bangladesh-based Islamic lifestyle brand.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const storeConfig = await getStoreConfigCached();
  return (
    <html lang="en" className={`h-full antialiased ${googleSansFlex.variable}`}>
      <body className="min-h-full flex flex-col font-sans">
        <StoreConfigProvider value={storeConfig}>{children}</StoreConfigProvider>
      </body>
    </html>
  );
}
