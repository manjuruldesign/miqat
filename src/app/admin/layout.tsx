import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // /admin/login renders its own chrome; everything else needs a session.
  if (!user) {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-screen">
      <nav className="border-b border-neutral-200 px-6 py-4">
        <div className="mx-auto flex max-w-5xl items-center gap-6">
          <span className="font-semibold">MIQAT Admin</span>
          <Link href="/admin" className="text-sm text-neutral-600">
            Dashboard
          </Link>
          <Link href="/admin/products" className="text-sm text-neutral-600">
            Products
          </Link>
          <Link href="/admin/orders" className="text-sm text-neutral-600">
            Orders
          </Link>
          <Link href="/admin/inventory" className="text-sm text-neutral-600">
            Inventory
          </Link>
        </div>
      </nav>
      <main className="mx-auto max-w-5xl px-6 py-10">{children}</main>
    </div>
  );
}
