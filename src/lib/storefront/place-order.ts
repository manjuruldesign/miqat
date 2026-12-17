"use server";

import { createClient } from "@/lib/supabase/server";

export type PlaceOrderInput = {
  items: { slug: string; qty: number; variant?: string | null }[];
  name: string;
  phone: string;
  email: string;
  address: string;
  zone: string;
  payment: string;
  points: number;
  voucherCode: string | null;
  voucherAmount: number;
  note: string;
};

export type PlaceOrderResult =
  | { ok: true; id: string; number: string; subtotal: number; shippingFee: number; discount: number; total: number }
  | { ok: false; error: string };

/** Writes a real pending order (orders + order_items) via place_order_v2. Guests can order too (cash on delivery). */
export async function placeOrder(input: PlaceOrderInput): Promise<PlaceOrderResult> {
  try {
    const supabase = await createClient();
    // Not yet in the generated database types.
    const rpc = supabase.rpc.bind(supabase) as unknown as (
      fn: string,
      args: Record<string, unknown>
    ) => Promise<{ data: unknown; error: { message: string } | null }>;
    const { data, error } = await rpc("place_order_v2", {
      p_items: input.items,
      p_name: input.name,
      p_phone: input.phone,
      p_email: input.email,
      p_address: input.address,
      p_zone: input.zone,
      p_payment: input.payment,
      p_note: input.note,
    });
    if (error) return { ok: false, error: friendly(error.message) };
    const row = (Array.isArray(data) ? data[0] : data) as
      | { order_id: string; order_no: number | null; subtotal: number; shipping_fee: number; discount: number; total: number }
      | undefined;
    if (!row) return { ok: false, error: "Couldn't place the order. Please try again." };
    return {
      ok: true,
      id: row.order_id,
      number: row.order_no ? `MQ-${row.order_no}` : `MQ-${row.order_id.slice(0, 8).toUpperCase()}`,
      subtotal: Number(row.subtotal),
      shippingFee: Number(row.shipping_fee),
      discount: Number(row.discount),
      total: Number(row.total),
    };
  } catch {
    return { ok: false, error: "Couldn't place the order. Please try again." };
  }
}

const ERRORS: [string, string][] = [
  ["Your bag is empty", "Your cart is empty."],
  ["Name, phone and address are required", "Please add your name, phone number and address."],
  ["Some details are too long", "Some details are too long."],
  ["Too many orders from this number", "Too many orders from this number. Please call us to order."],
  ["That payment method isn't available", "That payment method isn't available right now."],
  ["Please sign in to pay online", "Log in to pay online, or choose cash on delivery."],
  ["We don't deliver to that area", "We don't deliver to that area right now."],
  ["An item in your bag is no longer available", "An item in your cart is no longer available."],
];
const friendly = (m: string) => ERRORS.find(([k]) => m.includes(k))?.[1] ?? "Couldn't place the order. Please try again.";
