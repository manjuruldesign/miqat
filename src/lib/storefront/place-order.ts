"use server";

import { createClient } from "@/lib/supabase/server";

export type PlaceOrderInput = {
  items: { slug: string; qty: number }[];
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

/** Writes a real pending order (orders + order_items) via the place_customer_order RPC. */
export async function placeOrder(input: PlaceOrderInput): Promise<PlaceOrderResult> {
  try {
    const supabase = await createClient();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return { ok: false, error: "Please log in to place your order" };

    // Not yet in the generated database types.
    const rpc = supabase.rpc.bind(supabase) as unknown as (
      fn: string,
      args: Record<string, unknown>
    ) => Promise<{ data: unknown; error: { message: string } | null }>;
    const { data, error } = await rpc("place_customer_order", {
      p_items: input.items,
      p_name: input.name,
      p_phone: input.phone,
      p_email: input.email,
      p_address: input.address,
      p_zone: input.zone,
      p_payment: input.payment,
      p_points: Math.max(0, Math.floor(input.points)),
      p_voucher_code: input.voucherCode,
      p_voucher_amount: Math.max(0, Math.floor(input.voucherAmount)),
      p_note: input.note,
    });
    if (error) return { ok: false, error: error.message };
    const row = (Array.isArray(data) ? data[0] : data) as
      | { order_id: string; subtotal: number; shipping_fee: number; discount: number; total: number }
      | undefined;
    if (!row) return { ok: false, error: "We couldn’t place your order. Please try again." };
    const { data: numbered } = await supabase.from("orders").select("order_no").eq("id", row.order_id).maybeSingle();
    return {
      ok: true,
      id: row.order_id,
      number: numbered?.order_no ? `MQ-${numbered.order_no}` : `MQ-${row.order_id.slice(0, 8).toUpperCase()}`,
      subtotal: Number(row.subtotal),
      shippingFee: Number(row.shipping_fee),
      discount: Number(row.discount),
      total: Number(row.total),
    };
  } catch {
    return { ok: false, error: "We couldn’t place your order. Please try again." };
  }
}
