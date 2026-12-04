import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getCategoriesWithCounts } from "@/lib/storefront/listing";
import { getAccountViewer } from "@/lib/storefront/account-viewer";
import { Navbar } from "@/components/storefront/navbar";
import { Footer } from "@/components/storefront/footer";
import { AccountSidebar } from "@/components/storefront/account/account-sidebar";
import { AccountBreadcrumb } from "@/components/storefront/account/account-breadcrumb";
import { ToastProvider } from "@/components/storefront/account/ui";
import { AccountBanner } from "@/components/storefront/account/account-banner";

export const metadata: Metadata = {
  title: "My account — MIQAT",
};

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const [categories, viewer] = await Promise.all([getCategoriesWithCounts(supabase), getAccountViewer()]);

  return (
    <ToastProvider>
      <Navbar categories={categories} />
      <main className="flex w-full flex-col gap-6 px-5 pb-24 pt-8 md:px-10 lg:px-20">
        <AccountBanner fullName={viewer.fullName} />
        <AccountBreadcrumb />
        <div className="flex w-full flex-col items-start gap-8 lg:flex-row lg:gap-10">
          <AccountSidebar fullName={viewer.fullName} />
          <div className="flex w-full min-w-0 flex-1 flex-col gap-6">{children}</div>
        </div>
      </main>
      <Footer />
    </ToastProvider>
  );
}
