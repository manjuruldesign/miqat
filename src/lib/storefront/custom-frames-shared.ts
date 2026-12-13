/**
 * Custom name frames ("নামসহ হাদিয়া ফ্রেম").
 * Each design is a normal product in this category: add it in Admin -> Products with its
 * photos and price. The storefront lists the active ones at /custom-frames and orders go
 * through place_frame_order, which keeps the names list on the order.
 */
export const CUSTOM_FRAME_CATEGORY = "custom-frames";
export const CUSTOM_FRAME_PATH = "/custom-frames";
export const CUSTOM_FRAME_LABEL = "নামসহ হাদিয়া ফ্রেম";

/** Most names in one order; matches the database check. */
export const MAX_FRAME_NAMES = 300;
export const MAX_NAME_LENGTH = 80;

/** Splits the names box into a clean list: one name per line, blanks dropped. */
export function parseNames(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((n) => n.trim())
    .filter(Boolean);
}
