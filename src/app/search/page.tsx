import { createClient } from "@/lib/supabase/server";
import { getCategoriesWithCounts, searchProducts } from "@/lib/storefront/listing";
import { Navbar } from "@/components/storefront/navbar";
import { Footer } from "@/components/storefront/footer";
import { FilterListing } from "@/components/storefront/filter-listing";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = (q ?? "").trim();
  const supabase = await createClient();

  const [categories, products] = await Promise.all([
    getCategoriesWithCounts(supabase),
    searchProducts(supabase, query),
  ]);

  return (
    <>
      <Navbar categories={categories} />
      <main className="flex w-full flex-col">
        <FilterListing
          title="Search results"
          description={query ? `Showing results for "${query}"` : "Search for products across the whole MIQAT catalog."}
          breadcrumb={query ? `Search results for "${query}"` : "Search"}
          categories={categories}
          products={products}
          searchQuery={query}
        />
      </main>
      <Footer />
    </>
  );
}
