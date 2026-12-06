import { notFound } from "next/navigation";
import { countPendingReviews, getProductDetail, listCategories } from "@/lib/catalog/queries";
import { ProductTabs } from "@/components/admin/products/product-tabs";
import { ProductForm } from "@/components/admin/products/product-form";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const [{ product, error }, { rows: categories }, pendingReviews] = await Promise.all([
    getProductDetail(id),
    listCategories(),
    countPendingReviews(id),
  ]);

  if (error || !product) notFound();

  return (
    <div className="flex flex-col gap-[var(--spacing-2xl)]">
      <div>
        <h1 className="text-[length:var(--text-display-xs)] font-medium leading-[var(--leading-display-xs)] text-[var(--color-text-primary)]">
          {product.name}
        </h1>
        <p className="mt-1 text-[length:var(--text-sm)] text-[var(--color-text-secondary)]">
          /{product.slug}
        </p>
      </div>
      <ProductTabs productId={product.id} active="details" pendingReviews={pendingReviews} />
      <ProductForm mode="edit" product={product} categories={categories} />
    </div>
  );
}
