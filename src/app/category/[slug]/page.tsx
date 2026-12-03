import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCategoriesWithCounts, getProductsByCategory } from "@/lib/storefront/listing";
import { Navbar } from "@/components/storefront/navbar";
import { Footer } from "@/components/storefront/footer";
import { FilterListing } from "@/components/storefront/filter-listing";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: category } = await supabase
    .from("categories")
    .select("id, name, slug, description")
    .eq("slug", slug)
    .maybeSingle();

  if (!category) notFound();

  const [categories, products] = await Promise.all([
    getCategoriesWithCounts(supabase),
    getProductsByCategory(supabase, category.id),
  ]);

  return (
    <>
      <Navbar categories={categories} />
      <main className="flex w-full flex-col">
        <FilterListing
          title={category.name}
          description={category.description ?? `Shop every ${category.name} product, curated for faith and daily life.`}
          breadcrumb={category.name}
          categories={categories}
          activeCategorySlug={category.slug}
          products={products}
        />
      </main>
      <Footer />
    </>
  );
}
