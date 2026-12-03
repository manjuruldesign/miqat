"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { OrderStatus } from "@/lib/dashboard/format";
import type { PaymentStatus } from "@/lib/orders/queries";

export type ActionResult = { success: true } | { success: false; error: string };

/**
 * Which status an order can move to next. Keeps staff from skipping steps
 * (e.g. pending straight to delivered) or reviving a cancelled/returned
 * order. `returned` only makes sense once a delivered order is back.
 *
 * Note: moving an order through these states does NOT touch inventory.
 * There's no checkout flow yet that reserves or decrements stock when an
 * order is placed, so there's nothing here for a status change to reverse
 * or commit. When that flow exists, this is the place to wire it in.
 */
const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: ["returned"],
  cancelled: [],
  returned: [],
};

export async function updateOrderStatus(id: string, nextStatus: OrderStatus): Promise<ActionResult> {
  const supabase = await createClient();

  const { data: existing, error: fetchError } = await supabase
    .from("orders")
    .select("status")
    .eq("id", id)
    .maybeSingle();

  if (fetchError) return { success: false, error: fetchError.message };
  if (!existing) return { success: false, error: "Order not found." };

  const currentStatus = existing.status as OrderStatus;
  if (currentStatus === nextStatus) return { success: true };

  if (!ALLOWED_TRANSITIONS[currentStatus]?.includes(nextStatus)) {
    return {
      success: false,
      error: `Can't move an order from "${currentStatus}" straight to "${nextStatus}".`,
    };
  }

  const { error } = await supabase.from("orders").update({ status: nextStatus }).eq("id", id);
  if (error) return { success: false, error: error.message };

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
  return { success: true };
}

export async function updatePaymentStatus(id: string, nextStatus: PaymentStatus): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.from("orders").update({ payment_status: nextStatus }).eq("id", id);
  if (error) return { success: false, error: error.message };

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
  return { success: true };
}
