import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export type FrameDetails = {
  designSlug: string;
  designName: string | null;
  names: string[];
  institution: string | null;
  year: string | null;
  instructions: string | null;
};

/** Names and print details for a custom frame order, or null for any other order. */
export async function getFrameDetails(orderId: string): Promise<FrameDetails | null> {
  try {
    // order_frame_details is not in the generated database types yet.
    const supabase = (await createClient()) as unknown as SupabaseClient;
    const { data, error } = await supabase
      .from("order_frame_details")
      .select("design_slug, names, institution, year_label, instructions")
      .eq("order_id", orderId)
      .maybeSingle();
    if (error || !data) return null;
    const row = data as unknown as {
      design_slug: string;
      names: string[] | null;
      institution: string | null;
      year_label: string | null;
      instructions: string | null;
    };
    const { data: product } = await supabase.from("products").select("name").eq("slug", row.design_slug).maybeSingle();
    return {
      designSlug: row.design_slug,
      designName: (product as { name?: string } | null)?.name ?? null,
      names: row.names ?? [],
      institution: row.institution,
      year: row.year_label,
      instructions: row.instructions,
    };
  } catch {
    return null;
  }
}
