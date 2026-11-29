import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  const supabase = await createClient();
  const { data: categories } = await supabase
    .from("categories")
    .select("id, name, slug")
    .order("sort_order");

  return (
    <main className="mx-auto max-w-[1024px] px-6 py-16">
      <header className="mb-12">
        <h1 className="text-3xl font-semibold tracking-tight">MIQAT</h1>
        <p className="mt-2 text-neutral-600">Islamic Lifestyle, Thoughtfully Curated.</p>
      </header>

      <section>
        <h2 className="mb-4 text-sm font-medium uppercase tracking-wide text-neutral-500">
          Categories
        </h2>
        {categories && categories.length > 0 ? (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {categories.map((c) => (
              <li
                key={c.id}
                className="rounded-lg border border-neutral-200 px-4 py-6 text-center"
              >
                {c.name}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-neutral-500">
            No categories yet — add some from the admin panel.
          </p>
        )}
      </section>
    </main>
  );
}
