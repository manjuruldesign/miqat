import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo/json-ld";

/** Shop pages are open to search engines; admin, account, cart, checkout and sign-in pages are not. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/account", "/cart", "/checkout", "/api/", "/auth/", "/login", "/signup", "/forgot-password"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
