"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath, revalidateTag } from "next/cache";
import type { OrderStatus } from "@/lib/dashboard/format";
import type { PaymentStatus } from "@/lib/orders/queries";

export type ActionResult = { success: true } | { success: false; error: string };

/**
 * Which status an order can move to next. Keeps staff from skipping steps
 * (e.g. pending straight to delivered) or reviving a cancelled/returned
 * order. `returned` only makes sense once a delivered order is back.
 */
const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: ["returned"],
  cancelled: [],
  returned: [],
};

/**
 * The two transitions that move physical stock: confirming an order is the
 * one point where it commits inventory (FIFO across batches, via the
 * confirm_order_stock Postgres function); cancelling a confirmed order or
 * returning a delivered one is the one point where committed stock comes
 * back (release_order_stock). Every other transition (confirmed->shipped,
 * shipped->delivered, pending->cancelled before anything was committed)
 * leaves inventory alone.
 */
function stockEffect(from: OrderStatus, to: OrderStatus): "commit" | "release" | "none" {
  if (from === "pending" && to === "confirmed") return "commit";
  if (from === "confirmed" && to === "cancelled") return "release";
  if (from === "delivered" && to === "returned") return "release";
  return "none";
}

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

  const effect = stockEffect(currentStatus, nextStatus);

  // Commit stock before the status flips to "confirmed" — if there isn't
  // enough on hand, the order stays "pending" rather than becoming
  // confirmed without the stock to back it.
  if (effect === "commit") {
    const { error: stockError } = await supabase.rpc("confirm_order_stock", { p_order_id: id });
    if (stockError) return { success: false, error: stockError.message };
  }

  const { error } = await supabase.from("orders").update({ status: nextStatus }).eq("id", id);
  if (error) return { success: false, error: error.message };

  // Release committed stock after the status change, not before — a
  // cancellation should only hand stock back once it's actually recorded.
  if (effect === "release") {
    const { error: stockError } = await supabase.rpc("release_order_stock", { p_order_id: id });
    if (stockError) {
      return {
        success: false,
        error: `Order was marked "${nextStatus}", but releasing its stock failed: ${stockError.message}. Check inventory for this order manually.`,
      };
    }
  }

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/admin/inventory");
  revalidateTag("catalog", "max");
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
