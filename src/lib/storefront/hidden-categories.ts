import { CUSTOM_PRINT_CATEGORIES } from "./custom-frames-shared";

/**
 * DEMO (watch-only store): categories kept off the storefront. Their rows stay in the
 * database untouched; the shop, search, menus and product pages just don't show them.
 */
export const HIDDEN_CATEGORIES = ["panjabi", "attar", "foods", "islamic-books", "home-lifestyle", ...CUSTOM_PRINT_CATEGORIES];

export const isHiddenCategory = (slug: string | null | undefined) => Boolean(slug && HIDDEN_CATEGORIES.includes(slug));

type CatField = { slug?: string | null } | { slug?: string | null }[] | null | undefined;

/** Category slug of a joined row, whether PostgREST returned an object or an array. */
export const catSlug = (c: CatField) => (Array.isArray(c) ? c[0]?.slug ?? null : c?.slug ?? null);

/** Drops rows whose category is hidden. */
export const visibleRows = <T extends { categories?: CatField }>(rows: T[]) => rows.filter((r) => !isHiddenCategory(catSlug(r.categories)));
