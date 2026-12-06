"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { SETTINGS_TAG } from "@/lib/settings/store";

export interface CategoryMenuInput {
  id: string;
  showInMenu: boolean;
  menuLabel: string;
}

export type CategoryMenuResult = { success: true } | { success: false; error: string; fieldErrors?: Record<string, string> };

/** Save which categories appear in the storefront menus, their labels and order (array order). */
export async function saveCategoryMenu(rows: CategoryMenuInput[]): Promise<CategoryMenuResult> {
  const fieldErrors: Record<string, string> = {};
  for (const r of rows) {
    const label = r.menuLabel.trim();
    if (label.length > 24) fieldErrors[r.id] = "Keep it to 24 characters so the menu fits.";
  }
  if (Object.keys(fieldErrors).length) return { success: false, error: "Please fix the highlighted labels.", fieldErrors };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Your session has expired — sign in again." };

  const { data: before } = await supabase.from("categories").select("id, name, show_in_menu");
  const now = new Date().toISOString();
  const results = await Promise.all(
    rows.map((r, i) =>
      supabase
        .from("categories")
        .update({ show_in_menu: r.showInMenu, menu_label: r.menuLabel.trim() || null, sort_order: i, updated_at: now })
        .eq("id", r.id)
        .select("id")
    )
  );
  const failed = results.find((r) => r.error || !r.data?.length);
  if (failed) return { success: false, error: failed.error?.message ?? "You don't have permission to change categories." };

  const was = new Map((before ?? []).map((c) => [c.id, c]));
  const turnedOn = rows.filter((r) => r.showInMenu && was.get(r.id)?.show_in_menu === false).map((r) => was.get(r.id)!.name);
  const turnedOff = rows.filter((r) => !r.showInMenu && was.get(r.id)?.show_in_menu === true).map((r) => was.get(r.id)!.name);
  const parts = [
    turnedOn.length ? `Showed ${turnedOn.join(", ")}` : "",
    turnedOff.length ? `Hid ${turnedOff.join(", ")}` : "",
  ].filter(Boolean);
  await supabase.from("admin_activity").insert({
    area: "categories",
    action: (parts.length ? `${parts.join(" · ")} in the store menu` : "Store menu labels or order updated").slice(0, 200),
    sensitive: false,
    actor_id: user.id,
  });

  revalidateTag(SETTINGS_TAG, "max");
  revalidateTag("catalog", "max");
  revalidatePath("/", "layout");
  return { success: true };
}
