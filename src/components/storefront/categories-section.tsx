import Link from "next/link";

type Category = { id: string; name: string; slug: string };

export function CategoriesSection({ categories }: { categories: Category[] }) {
  if (categories.length === 0) return null;

  return (
    <section className="w-full px-5 py-10 md:px-10 md:py-14 lg:px-20 lg:py-16">
      <div className="mb-6 flex items-center justify-between md:mb-8">
        <h2 className="font-display text-[24px] font-medium md:text-[28px] tracking-[-0.28px] text-[var(--color-text-primary,#181b25)]">
          Shop by category
        </h2>
        <Link
          href="/categories"
          className="text-sm font-medium text-[var(--color-primary-600,#750d2f)]"
        >
          View all
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-3 sm:gap-4 md:grid-cols-6 lg:flex lg:flex-wrap lg:gap-6">
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/category/${category.slug}`}
            className="group flex aspect-square w-full flex-col lg:h-[176px] lg:w-[176px] items-center justify-center gap-2 rounded-[18px] sm:gap-3 lg:rounded-[24px] bg-[var(--color-background-tertiary,#f2f5f8)] text-center transition-transform hover:-translate-y-0.5"
          >
            <span
              aria-hidden
              className="flex size-10 items-center sm:size-14 justify-center rounded-full bg-white text-xl text-[var(--color-greyscale-400,#6d6c79)]"
            >
              {category.name.charAt(0)}
            </span>
            <span className="px-2 text-xs font-medium sm:text-sm lg:px-3 lg:text-base text-[var(--color-greyscale-400,#6d6c79)] group-hover:text-[var(--color-text-primary,#181b25)]">
              {category.name}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
