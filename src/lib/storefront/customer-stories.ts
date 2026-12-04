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
  | { kind: "reel"; poster: string; video: string; duration: string }
);

export const CUSTOMER_STORIES: CustomerStory[] = [];
