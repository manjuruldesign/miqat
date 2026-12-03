import Link from "next/link";

type Category = { id: string; name: string; slug: string };

export function CategoriesSection({ categories }: { categories: Category[] }) {
  if (categories.length === 0) return null;

  return (
    <section className="w-full px-20 py-16">
      <div className="mb-8 flex items-center justify-between">
        <h2 className="font-display text-[28px] font-medium tracking-[-0.28px] text-[var(--color-text-primary,#181b25)]">
          Shop by category
        </h2>
        <Link
          href="/categories"
          className="text-sm font-medium text-[var(--color-primary-600,#750d2f)]"
        >
          View all
        </Link>
      </div>

      <div className="flex flex-wrap gap-6">
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/category/${category.slug}`}
            className="group flex h-[176px] w-[176px] flex-col items-center justify-center gap-3 rounded-[24px] bg-[var(--color-background-tertiary,#f2f5f8)] text-center transition-transform hover:-translate-y-0.5"
          >
            <span
              aria-hidden
              className="flex size-14 items-center justify-center rounded-full bg-white text-xl text-[var(--color-greyscale-400,#6d6c79)]"
            >
              {category.name.charAt(0)}
            </span>
            <span className="px-3 text-base font-medium text-[var(--color-greyscale-400,#6d6c79)] group-hover:text-[var(--color-text-primary,#181b25)]">
              {category.name}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
