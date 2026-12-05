"use client";

import { useSyncExternalStore } from "react";
import type { BagSeed, CartLine, WishItem } from "@/lib/storefront/bag";

/**
 * Client cart + wishlist kept in localStorage until checkout is wired to a
 * real orders table. Signed-in visitors start from the demo bag (the same
 * items the checkout page shows); guests start empty.
 */
type BagState = { cart: CartLine[]; wishlist: WishItem[]; seeded: boolean };

const KEY = "miqat.bag.v1";
const EMPTY: BagState = { cart: [], wishlist: [], seeded: false };

let state: BagState = EMPTY;
let hydrated = false;
let viewerSignedIn = false;

export const isViewerSignedIn = () => viewerSignedIn;

/** Ask the navbar to open its cart preview (after an add to cart). */
export const openCartPreview = () => window.dispatchEvent(new CustomEvent("miqat:open-cart"));
const listeners = new Set<() => void>();

function hydrate() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) state = { ...EMPTY, ...(JSON.parse(raw) as BagState) };
  } catch {
    /* storage unavailable */
  }
}

function set(next: BagState) {
  state = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable */
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  hydrate();
  listeners.add(listener);
  queueMicrotask(listener);
  return () => listeners.delete(listener);
}

export function useBag() {
  return useSyncExternalStore(subscribe, () => state, () => EMPTY);
}

/** First visit after sign-in: fill with the demo bag once. Sign-out clears it. */
export function syncBag(signedIn: boolean, seed: BagSeed) {
  hydrate();
  viewerSignedIn = signedIn;
  if (!signedIn) {
    if (state.seeded || state.cart.length || state.wishlist.length) set(EMPTY);
    return;
  }
  if (!state.seeded) set({ cart: seed.cart, wishlist: seed.wishlist, seeded: true });
}

export function clearCart() {
  hydrate();
  set({ ...state, cart: [] });
}

export function setCartQty(slug: string, qty: number) {
  hydrate();
  if (qty < 1) return removeFromCart(slug);
  set({ ...state, cart: state.cart.map((l) => (l.slug === slug ? { ...l, qty: Math.min(20, qty) } : l)) });
}

/** Moves a cart line to the wishlist. */
export function saveForLater(slug: string) {
  hydrate();
  const l = state.cart.find((x) => x.slug === slug);
  if (!l) return;
  const wishlist = state.wishlist.some((w) => w.slug === slug)
    ? state.wishlist
    : [{ slug, name: l.variant ? `${l.name} · ${l.variant}` : l.name, price: l.price, compareAt: l.compareAt ?? null, image: l.image }, ...state.wishlist];
  set({ ...state, cart: state.cart.filter((x) => x.slug !== slug), wishlist });
}

export function removeFromCart(slug: string) {
  hydrate();
  set({ ...state, cart: state.cart.filter((l) => l.slug !== slug) });
}

export function addToCart(line: Omit<CartLine, "qty">, qty = 1) {
  hydrate();
  const existing = state.cart.find((l) => l.slug === line.slug);
  const cart = existing
    ? state.cart.map((l) => (l.slug === line.slug ? { ...l, qty: Math.min(20, l.qty + qty) } : l))
    : [...state.cart, { ...line, qty }];
  set({ ...state, cart });
}

export function removeFromWishlist(slug: string) {
  hydrate();
  set({ ...state, wishlist: state.wishlist.filter((w) => w.slug !== slug) });
}

export function toggleWishlist(item: WishItem) {
  hydrate();
  const has = state.wishlist.some((w) => w.slug === item.slug);
  set({ ...state, wishlist: has ? state.wishlist.filter((w) => w.slug !== item.slug) : [item, ...state.wishlist] });
}

export function moveWishlistToCart() {
  hydrate();
  let cart = state.cart;
  for (const w of state.wishlist) {
    if (w.price === null) continue;
    const existing = cart.find((l) => l.slug === w.slug);
    cart = existing
      ? cart.map((l) => (l.slug === w.slug ? { ...l, qty: Math.min(20, l.qty + 1) } : l))
      : [...cart, { slug: w.slug, name: w.name, variant: "", price: w.price, compareAt: w.compareAt, image: w.image, qty: 1 }];
  }
  set({ ...state, cart, wishlist: state.wishlist.filter((w) => w.price === null) });
}

export const cartCount = (cart: CartLine[]) => cart.reduce((n, l) => n + l.qty, 0);
export const cartSubtotal = (cart: CartLine[]) => cart.reduce((n, l) => n + l.price * l.qty, 0);
