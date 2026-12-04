import { createClient } from "@/lib/supabase/server";
import { DEMO_PROFILE } from "@/lib/storefront/account";

export type AccountViewer = {
  signedIn: boolean;
  fullName: string;
  email: string;
};

/** Signed-in customer's name/email, falling back to the demo account. */
export async function getAccountViewer(): Promise<AccountViewer> {
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    const user = data.user;
    if (!user) return { signedIn: false, fullName: DEMO_PROFILE.fullName, email: DEMO_PROFILE.email };
    const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
    const name =
      (typeof meta.full_name === "string" && meta.full_name) ||
      (typeof meta.name === "string" && meta.name) ||
      user.email?.split("@")[0] ||
      DEMO_PROFILE.fullName;
    return { signedIn: true, fullName: name, email: user.email ?? DEMO_PROFILE.email };
  } catch {
    return { signedIn: false, fullName: DEMO_PROFILE.fullName, email: DEMO_PROFILE.email };
  }
}
