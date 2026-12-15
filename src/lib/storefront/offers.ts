import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Launch offer: the selling price is an offer until `offer_ends_at` (set in Admin), with the regular
 * price (compare_at_price) struck through. After that time the regular price applies everywhere, and
 * checkout charges it too (see supabase/migrations/20261216_launch_offer_end_date.sql).
 */
export type OfferEnds = Record<string, string>;

/** slug → offer end time. Empty until the offer column exists, so pages keep working before the database update. */
export async function fetchOfferEnds(supabase: SupabaseClient, slugs?: string[]): Promise<OfferEnds> {
  let query = supabase.from("products").select("slug, offer_ends_at").not("offer_ends_at", "is", null);
  if (slugs?.length) query = query.in("slug", slugs);
  const { data, error } = await query;
  if (error || !data) return {};
  const out: OfferEnds = {};
  for (const row of data as { slug: string; offer_ends_at: string | null }[]) if (row.offer_ends_at) out[row.slug] = row.offer_ends_at;
  return out;
}

export type OfferPrice = { price: number | null; compareAt: number | null; offerEndsAt: string | null };

/**
 * While the offer runs: price stays the offer price, compareAt is the struck regular price, offerEndsAt is set (badge).
 * After it ends: the regular price becomes the price and the strike and badge go away.
 */
export function applyOffer(price: number | null, compareAt: number | null, endsAt: string | null | undefined, now = Date.now()): OfferPrice {
  if (!endsAt) return { price, compareAt, offerEndsAt: null };
  const ends = Date.parse(endsAt);
  const discounted = price !== null && compareAt !== null && compareAt > price;
  if (Number.isNaN(ends) || !discounted) return { price, compareAt, offerEndsAt: null };
  if (ends <= now) return { price: compareAt, compareAt: null, offerEndsAt: null };
  return { price, compareAt, offerEndsAt: endsAt };
}

/** Variant prices once the offer has ended: never below the regular price. */
export function offerEnded(endsAt: string | null | undefined, now = Date.now()): boolean {
  if (!endsAt) return false;
  const ends = Date.parse(endsAt);
  return !Number.isNaN(ends) && ends <= now;
}

export const LAUNCH_OFFER_LABEL = "Launch offer";

/** "২০ ডিসেম্বর" in Dhaka time, for "অফার চলবে … পর্যন্ত". */
export function offerEndLabel(endsAt: string): string {
  return new Intl.DateTimeFormat("bn-BD", { day: "numeric", month: "long", timeZone: "Asia/Dhaka" }).format(new Date(endsAt));
}
