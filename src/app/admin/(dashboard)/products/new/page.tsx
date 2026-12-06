import { listCategories } from "@/lib/catalog/queries";
import { ProductForm } from "@/components/admin/products/product-form";

export default async function NewProductPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const [{ category }, { rows: categories }] = await Promise.all([searchParams, listCategories()]);
  const defaultCategoryId = categories.find((c) => c.slug === category)?.id;

  return (
    <div className="flex flex-col gap-[var(--spacing-2xl)]">
      <div>
        <h1 className="text-[length:var(--text-display-xs)] font-medium leading-[var(--leading-display-xs)] text-[var(--color-text-primary)]">
          Add product
        </h1>
        <p className="mt-1 text-[length:var(--text-sm)] text-[var(--color-text-secondary)]">
          Create a new product and its sellable variants.
        </p>
      </div>
      <ProductForm mode="create" categories={categories} defaultCategoryId={defaultCategoryId} />
    </div>
  );
}
