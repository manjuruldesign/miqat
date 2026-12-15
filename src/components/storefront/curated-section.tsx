import { TopCollectionSection } from "./top-collection-section";
import type { StorefrontProduct } from "@/lib/storefront/products";

/** Curated picks, shown in the same layout and cards as Top collections. */
export function CuratedSection({ products }: { products: StorefrontProduct[] }) {
  return <TopCollectionSection title="Everyday picks" products={products.slice(0, 6)} />;
}
