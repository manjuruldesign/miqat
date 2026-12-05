"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath, revalidateTag } from "next/cache";
import type { ProductStatus, ProductVariantInput } from "@/lib/catalog/queries";

export interface ProductFormInput {
  name: string;
  slug: string;
  description: string;
  category_id: string | null;
  status: ProductStatus;
  variants: ProductVariantInput[];
}

export type ActionResult =
  | { success: true; id: string }
  | { success: false; error: string; fieldErrors?: Record<string, string> };

function validate(input: ProductFormInput): Record<string, string> | null {
  const errors: Record<string, string> = {};
  if (!input.name.trim()) errors.name = "Product name is required.";
  if (!input.slug.trim()) errors.slug = "Slug is required.";
  if (input.variants.length === 0) {
    errors.variants = "Add at least one variant — every product needs at least one sellable SKU.";
  }
  input.variants.forEach((v, i) => {
    if (!v.sku_code.trim()) errors[`variant-${i}-sku`] = "SKU is required.";
    if (!Number.isFinite(v.selling_price) || v.selling_price <= 0) {
      errors[`variant-${i}-price`] = "Selling price must be greater than 0.";
    }
    if (!Number.isInteger(v.reorder_threshold) || v.reorder_threshold < 0) {
      errors[`variant-${i}-reorder`] = "Reorder threshold must be 0 or more.";
    }
  });
  const skus = input.variants.map((v) => v.sku_code.trim().toUpperCase());
  const dupeSku = skus.find((s, i) => s && skus.indexOf(s) !== i);
  if (dupeSku) errors.variants = `SKU "${dupeSku}" is used more than once in this product.`;

  return Object.keys(errors).length ? errors : null;
}

/** Postgres unique_violation → which column/constraint it hit, read off the error detail/constraint name. */
function isUniqueViolation(error: { code?: string; message?: string }, constraintHint: string) {
  return error.code === "23505" && (error.message ?? "").includes(constraintHint);
}

export async function createProduct(input: ProductFormInput): Promise<ActionResult> {
  const fieldErrors = validate(input);
  if (fieldErrors) return { success: false, error: "Please fix the highlighted fields.", fieldErrors };

  const supabase = await createClient();

  const { data: product, error: productError } = await supabase
    .from("products")
    .insert({
      name: input.name.trim(),
      slug: input.slug.trim(),
      description: input.description.trim() || null,
      category_id: input.category_id,
      status: input.status,
    })
    .select("id")
    .single();

  if (productError) {
    if (isUniqueViolation(productError, "products_slug_key")) {
      return {
        success: false,
        error: "That slug is already in use.",
        fieldErrors: { slug: "This slug is already taken — try another." },
      };
    }
    return { success: false, error: productError.message };
  }

  const { error: variantsError } = await supabase.from("product_variants").insert(
    input.variants.map((v) => ({
      product_id: product.id,
      sku_code: v.sku_code.trim(),
      variant_label: v.variant_label?.trim() || null,
      selling_price: v.selling_price,
      reorder_threshold: v.reorder_threshold,
      is_active: v.is_active,
    }))
  );

  if (variantsError) {
    // Roll back the product row so a failed variant insert doesn't leave an
    // orphaned, variant-less product behind.
    await supabase.from("products").delete().eq("id", product.id);
    if (isUniqueViolation(variantsError, "product_variants_sku_code_key")) {
      return {
        success: false,
        error: "One of those SKUs is already used by another product.",
        fieldErrors: { variants: "A SKU here is already in use elsewhere — SKUs must be unique." },
      };
    }
    return { success: false, error: variantsError.message };
  }

  revalidatePath("/admin/products");

  revalidateTag("catalog", "max");
  return { success: true, id: product.id };
}

export async function updateProduct(id: string, input: ProductFormInput): Promise<ActionResult> {
  const fieldErrors = validate(input);
  if (fieldErrors) return { success: false, error: "Please fix the highlighted fields.", fieldErrors };

  const supabase = await createClient();

  const { error: productError } = await supabase
    .from("products")
    .update({
      name: input.name.trim(),
      slug: input.slug.trim(),
      description: input.description.trim() || null,
      category_id: input.category_id,
      status: input.status,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (productError) {
    if (isUniqueViolation(productError, "products_slug_key")) {
      return {
        success: false,
        error: "That slug is already in use.",
        fieldErrors: { slug: "This slug is already taken — try another." },
      };
    }
    return { success: false, error: productError.message };
  }

  // Existing variants (id set) are updated in place; new rows (no id) are
  // inserted. Nothing is deleted here — a saved variant can only be
  // deactivated (is_active: false), never hard-removed, since order_items
  // and inventory_batches may already reference it (see README/PRD on why
  // this is Archive, not Delete).
  const existing = input.variants.filter((v) => v.id);
  const incoming = input.variants.filter((v) => !v.id);

  for (const v of existing) {
    const { error } = await supabase
      .from("product_variants")
      .update({
        sku_code: v.sku_code.trim(),
        variant_label: v.variant_label?.trim() || null,
        selling_price: v.selling_price,
        reorder_threshold: v.reorder_threshold,
        is_active: v.is_active,
      })
      .eq("id", v.id!);
    if (error) {
      if (isUniqueViolation(error, "product_variants_sku_code_key")) {
        return {
          success: false,
          error: "One of those SKUs is already used by another product.",
          fieldErrors: { variants: "A SKU here is already in use elsewhere — SKUs must be unique." },
        };
      }
      return { success: false, error: error.message };
    }
  }

  if (incoming.length > 0) {
    const { error } = await supabase.from("product_variants").insert(
      incoming.map((v) => ({
        product_id: id,
        sku_code: v.sku_code.trim(),
        variant_label: v.variant_label?.trim() || null,
        selling_price: v.selling_price,
        reorder_threshold: v.reorder_threshold,
        is_active: v.is_active,
      }))
    );
    if (error) {
      if (isUniqueViolation(error, "product_variants_sku_code_key")) {
        return {
          success: false,
          error: "One of those SKUs is already used by another product.",
          fieldErrors: { variants: "A SKU here is already in use elsewhere — SKUs must be unique." },
        };
      }
      return { success: false, error: error.message };
    }
  }

  revalidatePath("/admin/products");

  revalidateTag("catalog", "max");
  revalidatePath(`/admin/products/${id}`);
  return { success: true, id };
}

export async function setProductStatus(id: string, status: ProductStatus): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("products")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) return { success: false, error: error.message };
  revalidatePath("/admin/products");
  revalidateTag("catalog", "max");
  return { success: true, id };
}
