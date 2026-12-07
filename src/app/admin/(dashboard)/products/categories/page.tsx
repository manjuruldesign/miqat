import Link from "next/link";
import { listCategoryMenu } from "@/lib/catalog/category-menu";
import { CategoryMenuManager } from "@/components/admin/products/category-menu-manager";

export const dynamic = "force-dynamic";
export const metadata = { title: "Reorder categories · Products" };

export default async function CategoriesPage() {
  const { rows, error } = await listCategoryMenu();
  return (
    <div className="flex flex-col gap-[var(--spacing-xl)]">
      <Link href="/admin/products" className="w-fit text-[length:var(--text-sm)] text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]">← Products</Link>
      <div>
        <h1 className="text-[length:var(--text-display-xs)] font-medium leading-[var(--leading-display-xs)] text-[var(--color-text-primary)]">Reorder categories</h1>
        <p className="mt-1 text-[length:var(--text-sm)] text-[var(--color-text-secondary)]">Choose which categories appear in the store menu, what they&apos;re called and in what order.</p>
      </div>
      {error ? (
        <p role="alert" className="rounded-[var(--radius-3xl)] bg-[var(--color-bg-primary)] p-[var(--spacing-xl)] text-[var(--color-error-500)]">Couldn&apos;t load categories: {error}</p>
      ) : (
        <CategoryMenuManager initial={rows} />
      )}
    </div>
  );
}
