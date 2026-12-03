"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Add, Trash } from "iconsax-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  createProduct,
  updateProduct,
  type ActionResult,
  type ProductFormInput,
} from "@/lib/catalog/actions";
import { slugify } from "@/lib/catalog/slug";
import type { ProductDetail, ProductStatus, ProductVariantInput } from "@/lib/catalog/queries";
import type { Tables } from "@/lib/supabase/database.types";

type DraftVariant = ProductVariantInput & { key: string };

function emptyVariant(): DraftVariant {
  return {
    key: crypto.randomUUID(),
    sku_code: "",
    variant_label: "",
    selling_price: 0,
    reorder_threshold: 0,
    is_active: true,
  };
}

export function ProductForm({
  mode,
  product,
  categories,
}: {
  mode: "create" | "edit";
  product?: ProductDetail;
  categories: Tables<"categories">[];
}) {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();

  const [name, setName] = React.useState(product?.name ?? "");
  const [slug, setSlug] = React.useState(product?.slug ?? "");
  const [slugTouched, setSlugTouched] = React.useState(mode === "edit");
  const [description, setDescription] = React.useState(product?.description ?? "");
  const [categoryId, setCategoryId] = React.useState(product?.category_id ?? "");
  const [status, setStatus] = React.useState<ProductStatus>(product?.status ?? "draft");
  const [variants, setVariants] = React.useState<DraftVariant[]>(
    product?.variants.length
      ? product.variants.map((v) => ({ ...v, key: v.id ?? crypto.randomUUID() }))
      : [emptyVariant()]
  );

  const [formError, setFormError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});

  function handleNameChange(value: string) {
    setName(value);
    if (!slugTouched) setSlug(slugify(value));
  }

  function updateVariant(key: string, patch: Partial<DraftVariant>) {
    setVariants((prev) => prev.map((v) => (v.key === key ? { ...v, ...patch } : v)));
  }

  function removeVariant(key: string) {
    setVariants((prev) => (prev.length > 1 ? prev.filter((v) => v.key !== key) : prev));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const input: ProductFormInput = {
      name,
      slug,
      description,
      category_id: categoryId || null,
      status,
      variants: variants.map((v) => ({
        id: v.id,
        sku_code: v.sku_code,
        variant_label: v.variant_label,
        selling_price: v.selling_price,
        reorder_threshold: v.reorder_threshold,
        is_active: v.is_active,
      })),
    };

    startTransition(async () => {
      const result: ActionResult =
        mode === "create" ? await createProduct(input) : await updateProduct(product!.id, input);

      if (!result.success) {
        setFormError(result.error);
        setFieldErrors(result.fieldErrors ?? {});
        return;
      }
      router.push(`/admin/products/${result.id}`);
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-[var(--spacing-2xl)]">
      {formError && (
        <div className="rounded-[var(--radius-2xl)] border border-[var(--color-error-300)] bg-[var(--color-error-50)] px-[var(--spacing-xl)] py-[var(--spacing-lg)] text-[length:var(--text-sm)] text-[var(--color-error-600)]">
          {formError}
        </div>
      )}

      <section className="flex flex-col gap-[var(--spacing-lg)] rounded-[var(--radius-3xl)] border border-[var(--color-border-default)] bg-[var(--color-bg-primary)] p-[var(--spacing-2xl)]">
        <h2 className="text-[length:var(--text-md)] font-medium text-[var(--color-text-primary)]">
          Basic information
        </h2>
        <Input
          label="Product name"
          value={name}
          onChange={(e) => handleNameChange(e.target.value)}
          error={fieldErrors.name}
          required
        />
        <Input
          label="Slug"
          value={slug}
          onChange={(e) => {
            setSlugTouched(true);
            setSlug(slugify(e.target.value));
          }}
          hint={!fieldErrors.slug ? "Used in the storefront URL — lowercase, hyphenated." : undefined}
          error={fieldErrors.slug}
          required
        />
        <Textarea
          label="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
        />
        <div className="grid grid-cols-1 gap-[var(--spacing-lg)] sm:grid-cols-2">
          <Select
            label="Category"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            placeholder="No category"
            options={categories.map((c) => ({ value: c.id, label: c.name }))}
          />
          <Select
            label="Status"
            value={status}
            onChange={(e) => setStatus(e.target.value as ProductStatus)}
            options={[
              { value: "draft", label: "Draft" },
              { value: "active", label: "Active" },
              { value: "archived", label: "Archived" },
            ]}
          />
        </div>
      </section>

      <section className="flex flex-col gap-[var(--spacing-lg)] rounded-[var(--radius-3xl)] border border-[var(--color-border-default)] bg-[var(--color-bg-primary)] p-[var(--spacing-2xl)]">
        <div className="flex items-center justify-between">
          <h2 className="text-[length:var(--text-md)] font-medium text-[var(--color-text-primary)]">
            Variants
          </h2>
          <Button
            type="button"
            variant="secondary"
            size="xsmall"
            onClick={() => setVariants((prev) => [...prev, emptyVariant()])}
          >
            <Add size={16} color="currentColor" />
            Add variant
          </Button>
        </div>

        {fieldErrors.variants && (
          <p className="text-[length:var(--text-sm)] text-[var(--color-error-500)]">{fieldErrors.variants}</p>
        )}

        <div className="flex flex-col gap-[var(--spacing-xl)]">
          {variants.map((variant, i) => (
            <div
              key={variant.key}
              className="flex flex-col gap-[var(--spacing-md)] rounded-[var(--radius-2xl)] border border-[var(--color-border-default)] p-[var(--spacing-lg)]"
            >
              <div className="grid grid-cols-1 gap-[var(--spacing-md)] sm:grid-cols-2">
                <Input
                  label="SKU"
                  value={variant.sku_code}
                  onChange={(e) => updateVariant(variant.key, { sku_code: e.target.value })}
                  error={fieldErrors[`variant-${i}-sku`]}
                  required
                />
                <Input
                  label="Variant label"
                  placeholder="e.g. 42mm, Blue"
                  value={variant.variant_label ?? ""}
                  onChange={(e) => updateVariant(variant.key, { variant_label: e.target.value })}
                />
                <Input
                  label="Selling price (৳)"
                  type="number"
                  min={0}
                  step="0.01"
                  value={variant.selling_price}
                  onChange={(e) => updateVariant(variant.key, { selling_price: Number(e.target.value) })}
                  error={fieldErrors[`variant-${i}-price`]}
                  required
                />
                <Input
                  label="Reorder threshold"
                  type="number"
                  min={0}
                  value={variant.reorder_threshold}
                  onChange={(e) =>
                    updateVariant(variant.key, { reorder_threshold: Number(e.target.value) })
                  }
                  error={fieldErrors[`variant-${i}-reorder`]}
                />
              </div>
              <div className="flex items-center justify-between">
                <Checkbox
                  label="Active"
                  checked={variant.is_active}
                  onChange={(e) => updateVariant(variant.key, { is_active: e.target.checked })}
                />
                <button
                  type="button"
                  onClick={() => removeVariant(variant.key)}
                  disabled={variants.length === 1}
                  className="flex items-center gap-1 text-[length:var(--text-sm)] text-[var(--color-error-500)] transition-opacity hover:opacity-70 disabled:opacity-30"
                >
                  <Trash size={16} color="currentColor" />
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="flex items-center justify-end gap-[var(--spacing-md)]">
        <Button type="button" variant="secondary" onClick={() => router.push("/admin/products")}>
          Cancel
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : mode === "create" ? "Create product" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
