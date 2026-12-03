import { notFound } from "next/navigation";
import { getProductDetail, listCategories } from "@/lib/catalog/queries";
import { ProductForm } from "@/components/admin/products/product-form";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const [{ product, error }, { rows: categories }] = await Promise.all([
    getProductDetail(id),
    listCategories(),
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
      <ProductForm mode="edit" product={product} categories={categories} />
    </div>
  );
}
