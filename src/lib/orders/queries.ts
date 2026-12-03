import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { OrderStatus } from "@/lib/dashboard/format";

export type PaymentStatus = "unpaid" | "paid" | "refunded" | "partial";

export interface OrderListFilters {
  status?: OrderStatus | "all";
  paymentStatus?: PaymentStatus | "all";
  search?: string;
}

export interface OrderListRow {
  id: string;
  customerName: string | null;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  itemCount: number;
  total: number;
  placedAt: string;
}

function one<T>(value: T | T[] | null): T | null {
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

export async function listOrders(filters: OrderListFilters = {}): Promise<{
  rows: OrderListRow[];
  error: string | null;
}> {
  const supabase = await createClient();

  let query = supabase
    .from("orders")
    .select(
      `id, status, payment_status, total, placed_at,
       customers ( full_name ),
       order_items ( quantity )`
    )
    .order("placed_at", { ascending: false });

  if (filters.status && filters.status !== "all") {
    query = query.eq("status", filters.status);
  }
  if (filters.paymentStatus && filters.paymentStatus !== "all") {
    query = query.eq("payment_status", filters.paymentStatus);
  }

  const { data, error } = await query;
  if (error) return { rows: [], error: error.message };

  type Row = {
    id: string;
    status: string;
    payment_status: string;
    total: number;
    placed_at: string;
    customers: { full_name: string } | { full_name: string }[] | null;
    order_items: { quantity: number }[] | null;
  };

  let rows: OrderListRow[] = ((data ?? []) as unknown as Row[]).map((o) => {
    const customer = one(o.customers);
    return {
      id: o.id,
      customerName: customer?.full_name ?? null,
      status: o.status as OrderStatus,
      paymentStatus: o.payment_status as PaymentStatus,
      itemCount: (o.order_items ?? []).reduce((sum, i) => sum + i.quantity, 0),
      total: Number(o.total),
      placedAt: o.placed_at,
    };
  });

  if (filters.search?.trim()) {
    const needle = filters.search.trim().toLowerCase();
    rows = rows.filter((r) => r.customerName?.toLowerCase().includes(needle));
  }

  return { rows, error: null };
}

export interface OrderItemRow {
  id: string;
  skuCode: string;
  variantLabel: string | null;
  productName: string;
  quantity: number;
  unitPrice: number;
  unitCostAtSale: number;
  lineTotal: number;
}

export interface OrderDetail {
  id: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: string | null;
  placedAt: string;
  customerName: string | null;
  customerEmail: string | null;
  customerPhone: string | null;
  shippingAddress: string | null;
  notes: string | null;
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  items: OrderItemRow[];
}

export async function getOrderDetail(id: string): Promise<{ order: OrderDetail | null; error: string | null }> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(
      `id, status, payment_status, payment_method, placed_at, shipping_address, notes,
       subtotal, discount, shipping_fee, total,
       customers ( full_name, email, phone ),
       order_items ( id, quantity, unit_price, unit_cost_at_sale,
         product_variants ( sku_code, variant_label, products ( name ) ) )`
    )
    .eq("id", id)
    .maybeSingle();

  if (error) return { order: null, error: error.message };
  if (!data) return { order: null, error: null };

  const customer = one(
    data.customers as { full_name: string; email: string | null; phone: string | null } | { full_name: string; email: string | null; phone: string | null }[] | null
  );

  type ItemRow = {
    id: string;
    quantity: number;
    unit_price: number;
    unit_cost_at_sale: number;
    product_variants: {
      sku_code: string;
      variant_label: string | null;
      products: { name: string } | { name: string }[] | null;
    } | null;
  };

  const items: OrderItemRow[] = ((data.order_items ?? []) as unknown as ItemRow[]).map((item) => {
    const variant = item.product_variants;
    const product = one(variant?.products ?? null);
    return {
      id: item.id,
      skuCode: variant?.sku_code ?? "—",
      variantLabel: variant?.variant_label ?? null,
      productName: product?.name ?? "—",
      quantity: item.quantity,
      unitPrice: Number(item.unit_price),
      unitCostAtSale: Number(item.unit_cost_at_sale),
      lineTotal: item.quantity * Number(item.unit_price),
    };
  });

  return {
    order: {
      id: data.id,
      status: data.status as OrderStatus,
      paymentStatus: data.payment_status as PaymentStatus,
      paymentMethod: data.payment_method,
      placedAt: data.placed_at,
      customerName: customer?.full_name ?? null,
      customerEmail: customer?.email ?? null,
      customerPhone: customer?.phone ?? null,
      shippingAddress: data.shipping_address,
      notes: data.notes,
      subtotal: Number(data.subtotal),
      discount: Number(data.discount),
      shippingFee: Number(data.shipping_fee),
      total: Number(data.total),
      items,
    },
    error: null,
  };
}
