"use client";

import * as React from "react";
import { Sidebar } from "@/components/admin/sidebar";
import { TopBar, type AdminUser } from "@/components/admin/top-bar";
import { MobileDrawer } from "@/components/admin/mobile-drawer";
import { BottomNav } from "@/components/admin/bottom-nav";
import { LogoutConfirmDialog } from "@/components/admin/logout-confirm-dialog";

export function AdminShell({
  user,
  children,
}: {
  user: AdminUser;
  children: React.ReactNode;
}) {
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [logoutOpen, setLogoutOpen] = React.useState(false);

  return (
    <div className="flex min-h-screen bg-[var(--color-bg-secondary)]">
      <Sidebar onLogoutClick={() => setLogoutOpen(true)} />

      <div className="flex min-h-screen w-full min-w-0 flex-col border-4 border-purple-500">
        <TopBar user={user} onLogoutClick={() => setLogoutOpen(true)} onMenuClick={() => setDrawerOpen(true)} />
        <main className="flex-1 border-4 border-orange-500 px-[var(--spacing-xl)] py-[var(--spacing-2xl)] pb-24 lg:px-[var(--spacing-3xl)] lg:py-[var(--spacing-3xl)] lg:pb-[var(--spacing-3xl)]">
          <div className="mx-auto w-full max-w-6xl border-4 border-blue-500">{children}</div>
        </main>
      </div>

      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} onLogoutClick={() => setLogoutOpen(true)} />
      <BottomNav onMoreClick={() => setDrawerOpen(true)} />
      <LogoutConfirmDialog open={logoutOpen} onClose={() => setLogoutOpen(false)} />
    </div>
  );
}
