import { notFound } from "next/navigation";
import { getProductDetail, listProductReviews } from "@/lib/catalog/queries";
import { ProductTabs } from "@/components/admin/products/product-tabs";
import { ReviewManager } from "@/components/admin/products/review-manager";

export default async function ProductReviewsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const [{ product, error }, { rows, error: reviewsError }] = await Promise.all([
    getProductDetail(id),
    listProductReviews(id),
  ]);
  if (error || !product) notFound();

  const pending = rows.filter((r) => r.status === "pending").length;

  return (
    <div className="flex flex-col gap-[var(--spacing-2xl)]">
      <div>
        <h1 className="text-[length:var(--text-display-xs)] font-medium leading-[var(--leading-display-xs)] text-[var(--color-text-primary)]">
          {product.name}
        </h1>
        <p className="mt-1 text-[length:var(--text-sm)] text-[var(--color-text-secondary)]">/{product.slug}</p>
      </div>
      <ProductTabs productId={product.id} active="reviews" pendingReviews={pending} />
      {reviewsError ? (
        <p className="text-[length:var(--text-sm)] text-[var(--color-error-500)]">Couldn&apos;t load reviews: {reviewsError}</p>
      ) : (
        <ReviewManager
          productId={product.id}
          productName={product.name}
          variants={product.variants.map((v) => v.variant_label).filter((l): l is string => !!l)}
          reviews={rows}
        />
      )}
    </div>
  );
}
