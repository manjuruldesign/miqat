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
    if (!row) return { ok: false, error: "অর্ডার করা যায়নি। আবার চেষ্টা করুন।" };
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
    return { ok: false, error: "অর্ডার করা যায়নি। আবার চেষ্টা করুন।" };
  }
}

const ERRORS: [string, string][] = [
  ["Your bag is empty", "আপনার কার্ট খালি।"],
  ["Name, phone and address are required", "নাম, ফোন নম্বর আর ঠিকানা দিন।"],
  ["Some details are too long", "কিছু তথ্য অনেক লম্বা হয়ে গেছে।"],
  ["Too many orders from this number", "এই নম্বর থেকে অনেকগুলো অর্ডার হয়েছে। অর্ডার করতে আমাদের ফোন দিন।"],
  ["That payment method isn't available", "এই পেমেন্ট পদ্ধতি এখন চালু নেই।"],
  ["Please sign in to pay online", "অনলাইনে পেমেন্টের জন্য লগইন করুন, অথবা ক্যাশ অন ডেলিভারি বেছে নিন।"],
  ["We don't deliver to that area", "এই এলাকায় এখন ডেলিভারি দিচ্ছি না।"],
  ["An item in your bag is no longer available", "কার্টের একটি পণ্য আর পাওয়া যাচ্ছে না।"],
];
const friendly = (m: string) => ERRORS.find(([k]) => m.includes(k))?.[1] ?? "অর্ডার করা যায়নি। আবার চেষ্টা করুন।";
