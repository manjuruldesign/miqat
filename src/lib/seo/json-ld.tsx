import type { StoreConfig } from "@/lib/settings/types";
import type { ProductDetail } from "@/lib/storefront/listing";

/** The live site address. Schema and sitemap URLs must be absolute. */
export const SITE_URL = "https://miqat.bd";

export const absoluteUrl = (path: string) => (/^https?:\/\//.test(path) ? path : `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`);

/** Renders structured data for search engines. `<` is escaped so text can never close the script tag. */
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

/** Organization (as an online store) and WebSite with the shop search, from Admin → Settings → Business. */
export function siteJsonLd(business: StoreConfig["business"]): Record<string, unknown>[] {
  const sameAs = [business.facebook, business.instagram, business.tiktok, business.youtube].filter(
    (u): u is string => typeof u === "string" && /^https:\/\//.test(u)
  );
  const org: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    "@id": `${SITE_URL}/#organization`,
    name: business.name || "MIQAT",
    url: SITE_URL,
    logo: absoluteUrl("/miqat-logo.svg"),
    ...(business.email ? { email: business.email } : {}),
    ...(business.phone ? { telephone: business.phone } : {}),
    address: {
      "@type": "PostalAddress",
      ...(business.address ? { streetAddress: business.address } : {}),
      ...(business.city ? { addressLocality: business.city } : {}),
      ...(business.division ? { addressRegion: business.division } : {}),
      ...(business.postcode ? { postalCode: business.postcode } : {}),
      addressCountry: "BD",
    },
    areaServed: { "@type": "Country", name: "Bangladesh" },
    currenciesAccepted: "BDT",
    paymentAccepted: "Cash on delivery",
    ...(sameAs.length ? { sameAs } : {}),
  };
  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: business.name || "MIQAT",
    url: SITE_URL,
    inLanguage: "en-BD",
    publisher: { "@id": `${SITE_URL}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/search?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  };
  return [org, website];
}

/** The brand from the product's specs ("Brand" row), if it has one. */
export const productBrand = (product: Pick<ProductDetail, "specs">) =>
  product.specs.find((s) => s.label.trim().toLowerCase() === "brand")?.value.trim() || null;

/** Product with its price offer, for Google's product results. Reviews are left out on purpose. */
export function productJsonLd(product: ProductDetail, images: string[], description: string | undefined): Record<string, unknown> {
  const url = `${SITE_URL}/product/${product.slug}`;
  const brand = productBrand(product);
  const model = product.specs.find((s) => s.label.trim().toLowerCase() === "model")?.value.trim();
  const prices = product.variants.map((v) => v.price).filter((p) => Number.isFinite(p) && p > 0);
  const inStock = product.variants.some((v) => v.inStock);
  const availability = `https://schema.org/${inStock ? "InStock" : "OutOfStock"}`;
  const seller = { "@id": `${SITE_URL}/#organization` };
  const offers = !prices.length
    ? undefined
    : prices.length === 1 || Math.min(...prices) === Math.max(...prices)
      ? { "@type": "Offer", url, priceCurrency: "BDT", price: Math.min(...prices), availability, itemCondition: "https://schema.org/NewCondition", seller }
      : {
          "@type": "AggregateOffer",
          url,
          priceCurrency: "BDT",
          lowPrice: Math.min(...prices),
          highPrice: Math.max(...prices),
          offerCount: prices.length,
          availability,
          itemCondition: "https://schema.org/NewCondition",
          seller,
        };
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    url,
    sku: product.slug,
    ...(images.length ? { image: images.slice(0, 6).map(absoluteUrl) } : {}),
    ...(description ? { description } : {}),
    ...(brand ? { brand: { "@type": "Brand", name: brand } } : {}),
    ...(model ? { model } : {}),
    ...(product.categoryName ? { category: product.categoryName } : {}),
    ...(offers ? { offers } : {}),
  };
}
