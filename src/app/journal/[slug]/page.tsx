import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCategoriesWithCounts, getProductBySlug } from "@/lib/storefront/listing";
import { ALL_ARTICLES, getArticle, getRelatedArticles, hasDetail } from "@/lib/storefront/about";
import { Navbar } from "@/components/storefront/navbar";
import { Footer } from "@/components/storefront/footer";
import { ArticleView, type ArticleProduct } from "@/components/storefront/about/article-view";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return ALL_ARTICLES.filter(hasDetail).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article || !hasDetail(article)) return { title: "Journal — MIQAT" };
  return {
    title: `${article.title} — MIQAT journal`,
    description: article.dek ?? article.excerpt,
    openGraph: { title: article.title, description: article.dek ?? article.excerpt, type: "article" },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article || !hasDetail(article)) notFound();

  const supabase = await createClient();
  const productSlugs = (article.body ?? []).flatMap((b) => (b.type === "products" ? b.slugs : []));
  const [categories, found] = await Promise.all([
    getCategoriesWithCounts(supabase),
    Promise.all(productSlugs.map((s) => getProductBySlug(supabase, s))),
  ]);

  const products: Record<string, ArticleProduct> = {};
  for (const p of found) {
    if (!p) continue;
    products[p.slug] = {
      slug: p.slug,
      name: p.name,
      price: p.variants[0]?.price ?? null,
      compareAtPrice: p.compareAtPrice,
    };
  }

  return (
    <>
      <Navbar categories={categories} />
      <main className="flex w-full flex-col">
        <ArticleView article={article} products={products} related={getRelatedArticles(article)} />
      </main>
      <Footer />
    </>
  );
}
