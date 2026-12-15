/**
 * Homepage "Customer experiences" (Figma 4333:14493).
 *
 * Only add entries that are real, verified reviews, and reels only with the
 * customer's consent (per the Figma component notes). The section stays
 * hidden while this list is empty.
 */
export type CustomerStory = {
  id: string;
  name: string; // e.g. "Rafiq H."
  city: string;
  product: { name: string; slug?: string; thumb?: string };
} & (
  | { kind: "text"; rating: 1 | 2 | 3 | 4 | 5; quote: string }
  | { kind: "reel"; poster: string; posterPosition?: string; video?: string; duration: string }
);

/**
 * True while the list below is sample content from the Figma file. The section
 * then shows a "Sample reviews" label and neutral copy so visitors aren't told
 * these are real customers. Set to false once the entries are real.
 */
export const STORIES_ARE_SAMPLES = false;

/** Real reviews only, as sent by the owner. The homepage section stays hidden while this is empty. */
export const CUSTOMER_STORIES: CustomerStory[] = [];
