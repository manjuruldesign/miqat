import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MIQAT — Islamic Lifestyle, Thoughtfully Curated.",
  description: "MIQAT is a Bangladesh-based Islamic lifestyle brand.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
