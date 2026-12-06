import { unstable_cache } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { DEFAULT_STORE_CONFIG, withDefaults, type StoreConfig } from "@/lib/settings/types";

export const SETTINGS_TAG = "settings";

/** Storefront settings (contact, delivery, payments, points), cached until an admin saves Settings. */
export const getStoreConfigCached = unstable_cache(
  async (): Promise<StoreConfig> => {
    try {
      const { data } = await createPublicClient()
        .from("app_settings")
        .select("key, value")
        .in("key", ["business", "delivery", "payments", "loyalty"]);
      const by = new Map((data ?? []).map((r: { key: string; value: unknown }) => [r.key, r.value]));
      return {
        business: withDefaults("business", by.get("business")),
        delivery: withDefaults("delivery", by.get("delivery")),
        payments: withDefaults("payments", by.get("payments")),
        loyalty: withDefaults("loyalty", by.get("loyalty")),
      };
    } catch {
      return DEFAULT_STORE_CONFIG;
    }
  },
  ["store-config-v1"],
  { revalidate: 600, tags: [SETTINGS_TAG] }
);
