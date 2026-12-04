import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import {
  getCategoriesWithCounts,
  getProductBySlug,
  getRelatedProducts,
} from "@/lib/storefront/listing";
import { Navbar } from "@/components/storefront/navbar";
import { Footer } from "@/components/storefront/footer";
import { ProductPurchasePanel } from "@/components/storefront/product-purchase-panel";
import { RelatedProducts } from "@/components/storefront/related-products";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const product = await getProductBySlug(supabase, slug);
  if (!product) notFound();

  const [categories, related] = await Promise.all([
    getCategoriesWithCounts(supabase),
    product.categoryId
      ? getRelatedProducts(supabase, product.categoryId, product.id)
      : Promise.resolve([]),
  ]);

  return (
    <>
      <Navbar categories={categories} />
      <main className="flex w-full flex-col px-5 py-6 md:px-10 md:py-8 lg:px-20">
        <nav className="flex flex-wrap items-center gap-2 pb-6 text-sm text-[var(--color-text-tertiary,#717784)]">
          <Link href="/" className="hover:text-[#181b25]">
            Home
          </Link>
          <span>/</span>
          {product.categoryName && product.categorySlug && (
            <>
              <Link href={`/category/${product.categorySlug}`} className="hover:text-[#181b25]">
                {product.categoryName}
              </Link>
              <span>/</span>
            </>
          )}
          <span className="text-[#181b25]">{product.name}</span>
        </nav>

        <div className="flex w-full flex-col gap-8 md:gap-10 lg:flex-row lg:gap-12">
          <div className="flex w-full flex-col gap-3 lg:w-[480px] lg:shrink-0">
            <div className="flex aspect-square w-full items-end justify-end rounded-[32px] bg-[var(--color-background-tertiary,#f2f5f8)] p-4">
              {product.compareAtPrice && (
                <span className="mr-auto self-start rounded-full bg-[var(--color-brand-background,#89122e)] px-3 py-1 text-xs font-medium text-white">
                  On sale
                </span>
              )}
            </div>
          </div>

          <ProductPurchasePanel product={product} />
        </div>

        <RelatedProducts products={related} categorySlug={product.categorySlug} />
      </main>
      <Footer />
    </>
  );
}
