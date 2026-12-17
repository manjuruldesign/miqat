/**
 * Made-to-order prints: name frames ("নামসহ হাদিয়া ফ্রেম") and nikahnama.
 * Each design is a normal product in the kind's category: add it in Admin -> Products
 * with its photos and price. The storefront lists the active ones on the kind's page and
 * orders go through place_print_order, which keeps the names or couple details on the order.
 */
export type PrintKind = "frame" | "nikahnama";

export const CUSTOM_FRAME_CATEGORY = "custom-frames";
export const CUSTOM_FRAME_PATH = "/custom-frames";
export const CUSTOM_FRAME_LABEL = "Named hadiya frames";

export const NIKAHNAMA_CATEGORY = "nikahnama";
export const NIKAHNAMA_PATH = "/nikahnama";
export const NIKAHNAMA_LABEL = "Nikahnama";

export const PRINT_KINDS: Record<PrintKind, { category: string; path: string; label: string; unit: string }> = {
  frame: { category: CUSTOM_FRAME_CATEGORY, path: CUSTOM_FRAME_PATH, label: CUSTOM_FRAME_LABEL, unit: "frames" },
  nikahnama: { category: NIKAHNAMA_CATEGORY, path: NIKAHNAMA_PATH, label: NIKAHNAMA_LABEL, unit: "copies" },
};

/** Categories whose products are made to order and kept out of the regular shop. */
export const CUSTOM_PRINT_CATEGORIES = [CUSTOM_FRAME_CATEGORY, NIKAHNAMA_CATEGORY];

export const kindForCategory = (slug: string | null | undefined): PrintKind | null =>
  slug === CUSTOM_FRAME_CATEGORY ? "frame" : slug === NIKAHNAMA_CATEGORY ? "nikahnama" : null;

/** Most names in one order; matches the database check. */
export const MAX_FRAME_NAMES = 300;
export const MAX_NAME_LENGTH = 80;
/** Most nikahnama copies in one order; matches the database check. */
export const MAX_NIKAHNAMA_COPIES = 10;
export const MAX_DETAIL_LENGTH = 150;

/** Couple details on a nikahnama. Keys match what the database accepts. */
export const NIKAHNAMA_FIELDS = [
  { key: "groom", label: "Groom's name", required: true, placeholder: "Groom's full name" },
  { key: "groom_father", label: "Groom's father's name", required: false, placeholder: "Father's name" },
  { key: "bride", label: "Bride's name", required: true, placeholder: "Bride's full name" },
  { key: "bride_father", label: "Bride's father's name", required: false, placeholder: "Father's name" },
  { key: "date", label: "Wedding date", required: true, placeholder: "e.g. 12 January 2027" },
  { key: "venue", label: "Venue", required: false, placeholder: "Mosque or event venue" },
  { key: "mahr", label: "Mahr", required: false, placeholder: "As it should be written" },
] as const;
export type NikahnamaKey = (typeof NIKAHNAMA_FIELDS)[number]["key"];

/** Splits the names box into a clean list: one name per line, blanks dropped. */
export function parseNames(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((n) => n.trim())
    .filter(Boolean);
}
