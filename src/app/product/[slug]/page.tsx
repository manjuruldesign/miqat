import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getCategoriesWithCounts, getProductBySlug, getRelatedProducts } from "@/lib/storefront/listing";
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
import { ProductDetailsTabs } from "@/components/storefront/product/product-details-tabs";
import { PairsWellWith } from "@/components/storefront/product/pairs-well-with";
import { detailKeysFor, getProductReviews } from "@/lib/storefront/reviews";
import { CATEGORY_LABEL } from "@/lib/storefront/shop-catalog";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const product = await getProductBySlug(supabase, slug);
  if (!product) return {};
  return {
    title: `${product.name} — MIQAT`,
    description: PRODUCT_CONTENT[slug]?.subtitle ?? product.description ?? undefined,
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const supabase = await createClient();

  const product = await getProductBySlug(supabase, slug);
  if (!product) notFound();

  const [categories, related, { reviews, summary }] = await Promise.all([
    getCategoriesWithCounts(supabase),
    getRelatedProducts(supabase, product.categoryId, product.id),
    getProductReviews(supabase, product.id),
  ]);

  const content = PRODUCT_CONTENT[slug] ?? {};
  const images = productImages(slug, product.images);
  const lowest = product.variants.filter((v) => v.inStock).map((v) => v.price);
  const price = lowest.length ? Math.min(...lowest) : null;
  const savePct =
    product.compareAtPrice && price !== null && product.compareAtPrice > price
      ? Math.round((1 - price / product.compareAtPrice) * 100)
      : 0;

  const specs = content.specs ?? [
    ...(product.categoryName ? [{ label: "Category", value: product.categoryName }] : []),
    ...(product.variants.length
      ? [{ label: product.variants.length > 1 ? "Options" : "Option", value: product.variants.map((v) => v.label).join(", ") }]
      : []),
    { label: "Delivery", value: "2–4 days across Bangladesh" },
    { label: "Payment", value: "Cash on delivery, bKash, Nagad or card" },
  ];

  return (
    <>
      <Navbar categories={categories} />
      <main className="mx-auto flex w-full max-w-[1440px] flex-col gap-12 px-5 pb-16 pt-6 md:px-10 md:pt-9 lg:px-20 lg:pb-24">
        <div className="flex flex-col gap-6 md:gap-9">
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

          <div className="flex w-full flex-col gap-6 lg:flex-row lg:items-stretch">
            <ProductGallery name={product.name} images={images} savePct={savePct} />
            <ProductPurchasePanel
              product={product}
              subtitle={content.subtitle ?? product.description}
              returnsNote={content.returnsNote ?? "Unused items in original packaging"}
              image={images[0] ?? null}
              rating={{ average: summary.average, count: summary.count }}
            />
          </div>
        </div>

        <div id="product-info" className="relative scroll-mt-28">
          <span id="reviews" aria-hidden className="absolute -top-28" />
          <ProductDetailsTabs
            headline={content.headline ?? product.name}
            paragraphs={content.paragraphs ?? [product.description ?? "Chosen for everyday Muslim life and checked by hand before it ships."]}
            specs={specs}
            howToUse={content.howToUse ?? HOW_TO_USE_BY_CATEGORY[product.categorySlug ?? ""] ?? DEFAULT_HOW_TO_USE}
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
      <Footer />
    </>
  );
}
