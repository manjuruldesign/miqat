import { getCategoriesCached, getProductCached, getRelatedCached, getReviewsCached } from "@/lib/storefront/cached";
import { sharingImageFor } from "@/lib/content/store";
import { notFound, redirect } from "next/navigation";
import { PRINT_KINDS, kindForCategory } from "@/lib/storefront/custom-frames-shared";
import Link from "next/link";
import type { Metadata } from "next";
import {
  DEFAULT_HOW_TO_USE,
  HOW_TO_USE_BY_CATEGORY,
  PRODUCT_CONTENT,
  productImages,
} from "@/lib/storefront/product-content";
import { Navbar } from "@/components/storefront/navbar";
import { Footer } from "@/components/storefront/footer";
import { ProductPurchasePanel } from "@/components/storefront/product-purchase-panel";
import { ProductGallery } from "@/components/storefront/product/product-gallery";
import { ProductQuickActions } from "@/components/storefront/product/product-quick-actions";
import { GiftBoxBanner } from "@/components/storefront/gift-box-banner";
import { getSiteContentCached } from "@/lib/content/store";
import { isLive } from "@/lib/content/types";
import { requestTime } from "@/lib/content/time";
import { ProductDetailsTabs } from "@/components/storefront/product/product-details-tabs";
import { PairsWellWith } from "@/components/storefront/product/pairs-well-with";
import { detailKeysFor } from "@/lib/storefront/reviews";
import { CATEGORY_LABEL } from "@/lib/storefront/shop-catalog";
import { JsonLd, productJsonLd } from "@/lib/seo/json-ld";

type Props = { params: Promise<{ slug: string }> };

/** "Poedagar P930 Steel watch price in Bangladesh | MIQAT": the way people in Bangladesh search for a watch. */
function productTitle(name: string, categorySlug: string | null) {
  const kind = categorySlug === "watches" && !/watch/i.test(name) ? " watch" : "";
  return `${name}${kind} price in Bangladesh | MIQAT`;
}

/** Admin SEO text first, then the product's own short copy, with delivery terms added when there's room. */
function productDescription(
  product: { seoDescription: string | null; subtitle: string | null; description: string | null },
  slug: string
) {
  if (product.seoDescription) return product.seoDescription;
  const base = (product.subtitle ?? PRODUCT_CONTENT[slug]?.subtitle ?? product.description ?? "").trim();
  if (!base) return undefined;
  const withDelivery = `${base.replace(/[.\s]+$/, "")}. Genuine, checked by hand. Cash on delivery all over Bangladesh.`;
  return withDelivery.length <= 170 ? withDelivery : base;
}


/** Breadcrumb is hidden to save space above the fold; set true to bring it back. */
const SHOW_BREADCRUMB = false as boolean;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductCached(slug);
  if (!product) return {};
  const title = product.seoTitle ?? productTitle(product.name, product.categorySlug);
  const description = productDescription(product, slug);
  const ogImage = product.ogImageUrl ?? productImages(slug, product.images)[0] ?? (await sharingImageFor())?.image_url ?? null;
  return {
    // Admin titles are used as-is (they usually already end in "| MIQAT").
    title: product.seoTitle ? { absolute: product.seoTitle } : title,
    description,
    keywords: product.seoKeywords?.length ? product.seoKeywords : undefined,
    alternates: { canonical: `/product/${slug}` },
    openGraph: {
      type: "website",
      siteName: "MIQAT",
      locale: "en_BD",
      title,
      description,
      url: `/product/${slug}`,
      images: ogImage ? [{ url: ogImage, alt: product.name }] : undefined,
    },
    twitter: {
      card: ogImage ? "summary_large_image" : "summary",
      title,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;

  const product = await getProductCached(slug);
  if (!product) notFound();
  // Frame designs need a names list, so they are ordered from their own page.
  const printKind = kindForCategory(product.categorySlug);
  if (printKind) redirect(`${PRINT_KINDS[printKind].path}/${slug}`);

  const [categories, related, { reviews, summary }, siteContent] = await Promise.all([
    getCategoriesCached(),
    getRelatedCached(product.categoryId, product.id),
    getReviewsCached(product.id),
    getSiteContentCached(),
  ]);

  const content = PRODUCT_CONTENT[slug] ?? {};
  const images = productImages(slug, product.images);
  const lowest = product.variants.filter((v) => v.inStock).map((v) => v.price);
  const price = lowest.length ? Math.min(...lowest) : null;
  const savePct =
    product.compareAtPrice && price !== null && product.compareAtPrice > price
      ? Math.round((1 - price / product.compareAtPrice) * 100)
      : 0;

  // Admin-entered content wins; the hand-written PRODUCT_CONTENT map and
  // generic copy only fill gaps for products not yet edited in admin.
  const subtitle = product.subtitle ?? content.subtitle ?? product.description;
  const returnsNote = product.returnsNote ?? content.returnsNote ?? "Check it at the door before you pay";
  const headline = product.headline ?? content.headline ?? product.name;
  const paragraphs = product.details
    ? product.details.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
    : content.paragraphs ?? [product.description ?? "Chosen with care, checked by hand before it ships."];
  const howToUse = product.howToUse?.length
    ? product.howToUse
    : content.howToUse ?? HOW_TO_USE_BY_CATEGORY[product.categorySlug ?? ""] ?? DEFAULT_HOW_TO_USE;

  const specs = product.specs?.length ? product.specs : content.specs ?? [
    ...(product.categoryName ? [{ label: "Category", value: product.categoryName }] : []),
    ...(product.variants.length
      ? [{ label: "Options", value: product.variants.map((v) => v.label).join(", ") }]
      : []),
    { label: "Delivery", value: "2–4 days, all over Bangladesh" },
    { label: "Payment", value: "Cash on delivery" },
  ];

  const jsonLd = productJsonLd(product, images, productDescription(product, slug));

  return (
    <>
      <JsonLd data={jsonLd} />
      <Navbar categories={categories} />
      <main className="mx-auto flex w-full max-w-[1440px] flex-col gap-12 px-5 pb-28 pt-4 md:px-10 md:pt-5 lg:px-20 lg:pb-24">
        <div className="flex flex-col gap-4 md:gap-5">
          {SHOW_BREADCRUMB && (
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm leading-5 tracking-[-0.1px] text-[#717784]">
            <Link href="/" className="hover:text-[#181b25]">
              Home
            </Link>
            <span aria-hidden>/</span>
            {product.categoryName && product.categorySlug && (
              <>
                <Link href={`/category/${product.categorySlug}`} className="hover:text-[#181b25]">
                  {product.categoryName}
                </Link>
                <span aria-hidden>/</span>
              </>
            )}
            <span aria-current="page" className="font-medium text-[#181b25]">
              {product.name}
            </span>
          </nav>
          )}

          <div className="flex w-full flex-col gap-6 lg:flex-row lg:items-start">
            <ProductGallery
              name={product.name}
              images={images}
              alts={product.imageAlts}
              savePct={savePct}
              actions={
                <ProductQuickActions
                  variant="overlay"
                  product={{ slug: product.slug, name: product.name, price, compareAt: product.compareAtPrice, image: images[0] ?? null, rating: summary.average, reviews: summary.count }}
                />
              }
            />
            <div className="flex w-full min-w-0 flex-col gap-3 lg:flex-1">
              <ProductPurchasePanel
                product={product}
                subtitle={subtitle}
                returnsNote={returnsNote}
                image={images[0] ?? null}
                rating={{ average: summary.average, count: summary.count }}
              />
            </div>
          </div>
        </div>

        <div id="product-info" className="relative scroll-mt-28">
          <span id="reviews" aria-hidden className="absolute -top-28" />
          <ProductDetailsTabs
            headline={headline}
            paragraphs={paragraphs}
            specs={specs}
            howToUse={howToUse}
            reviews={reviews}
            summary={summary}
            reviewProduct={{
              slug: product.slug,
              name: product.name,
              image: images[0] ?? null,
              categoryLabel: CATEGORY_LABEL[product.categorySlug ?? ""] ?? product.categoryName ?? "pieces",
              detailKeys: detailKeysFor(product.categorySlug),
              variants: product.variants.map((v) => v.label).filter((l) => l && l !== "Default"),
            }}
          />
        </div>

        <PairsWellWith products={related} categorySlug={product.categorySlug} categoryName={product.categoryName} />
      </main>
      {/* Same gift box section as the homepage (Admin → Content → Banners), skipped on gift box pages. */}
      {product.categorySlug !== "gift-box" && isLive(siteContent.banners.giftbox, requestTime()) && (
        <GiftBoxBanner banner={siteContent.banners.giftbox} showCombos={false} />
      )}
      <Footer />
    </>
  );
}
