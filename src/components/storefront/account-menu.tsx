"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Card, Headphone, Logout, Truck, User } from "@/lib/iconsax";
import { ChevronsIcon, SparkleIcon, UserIcon } from "./nav-icons";
import { createClient } from "@/lib/supabase/client";
import { PENDING_ORDER_COUNT, formatNumber, initialsOf } from "@/lib/storefront/account";
import { usePoints } from "@/components/storefront/account/points-store";

export type Viewer = { name: string; email: string; signedIn: boolean };

/**
 * Navbar account area. Signed in: points pill + profile button with the account
 * dropdown. Guests (first-time visitors, Figma 4470:133743): avatar pill only,
 * opening a sign-in / create-account menu.
 */
export function AccountMenu({ viewer }: { viewer: Viewer }) {
  const router = useRouter();
  const { balance } = usePoints();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function logOut() {
    setOpen(false);
    try {
      await createClient().auth.signOut();
    } catch {
      /* not signed in */
    }
    router.push("/");
    router.refresh();
  }

  if (!viewer.signedIn) return <GuestMenu open={open} setOpen={setOpen} wrapRef={wrapRef} />;

  const items = [
    { href: "/account", label: "My account", icon: User },
    { href: "/account/orders", label: "My orders", icon: Truck, badge: PENDING_ORDER_COUNT },
    { href: "/checkout", label: "Payment method", icon: Card },
    { href: "/account/help", label: "Help and Support", icon: Headphone },
  ];

  return (
    <div ref={wrapRef} className="relative hidden items-center gap-px sm:flex">
      <Link
        href="/account/points"
        className="flex h-10 items-center gap-0.5 rounded-l-full bg-[#f9f9f9] px-[13px] transition-colors hover:bg-[#f3f3f4]"
      >
        <SparkleIcon className="shrink-0 text-[var(--color-primary-400,#b84050)]" />
        <span className="whitespace-nowrap text-xs tracking-[0.24px] text-black">{formatNumber(balance)} points</span>
      </Link>
      <button
        type="button"
        aria-label="Account"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`flex h-10 items-center rounded-r-full pl-2.5 pr-3 text-[#0c0a20] transition-colors ${open ? "bg-[#f3f3f4]" : "bg-[#f9f9f9] hover:bg-[#f3f3f4]"}`}
      >
        <UserIcon />
        <ChevronsIcon />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+12px)] z-[60] flex w-[280px] animate-[modalIn_150ms_ease-out] flex-col gap-1 overflow-hidden rounded-[20px] border border-[#f3f3f4] bg-[#f9f9f9] shadow-[0px_40px_96px_-8px_rgba(88,92,95,0.2)]"
        >
          <div className="flex flex-col items-center gap-3 bg-white px-4 py-6 shadow-[0px_3px_8px_0px_rgba(0,0,0,0.05)]">
            <div className="rounded-full border border-dashed border-[#750d2f] p-1.5">
              <div className="flex size-16 items-center justify-center rounded-full bg-[#fff5f0] text-xl font-semibold text-[#750d2f]">
                {initialsOf(viewer.name)}
              </div>
            </div>
            <div className="flex w-full flex-col items-center gap-1 text-center leading-[1.5]">
              <p className="w-full truncate text-lg font-semibold text-[#141414]">{viewer.name}</p>
              <p className="w-full truncate text-xs text-[#727272]">{viewer.email}</p>
            </div>
          </div>
          <div className="flex flex-col bg-white p-1 shadow-[0px_3px_8px_0px_rgba(0,0,0,0.05)]">
            {items.map((item) => {
              const IconC = item.icon;
              return (
                <Link
                  key={item.href}
                  role="menuitem"
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex h-12 items-center gap-3 border-b border-dashed border-[#e4e3e5] px-3 py-2 text-sm font-medium leading-[1.5] text-[#555463] transition-colors hover:bg-[#f9f9f9] hover:text-[#141414]"
                >
                  <IconC size={20} variant="Linear" />
                  <span className="flex-1">{item.label}</span>
                  {item.badge ? (
                    <span className="flex size-5 items-center justify-center rounded-full border border-white bg-[#750d2f] text-[11px] font-medium text-white">
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}
            <button
              role="menuitem"
              type="button"
              onClick={logOut}
              className="flex h-12 items-center gap-3 px-3 py-2 text-left text-sm font-medium leading-[1.5] text-[#d54033] transition-colors hover:bg-[#fef2f3]"
            >
              <Logout size={20} variant="Linear" />
              Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function GuestMenu({
  open,
  setOpen,
  wrapRef,
}: {
  open: boolean;
  setOpen: (v: boolean | ((o: boolean) => boolean)) => void;
  wrapRef: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <div ref={wrapRef} className="relative hidden items-center sm:flex">
      <button
        type="button"
        aria-label="Account"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`flex h-10 items-center justify-center gap-[5px] rounded-full pl-2.5 pr-3 text-[#0c0a20] transition-colors ${open ? "bg-[#f3f3f4]" : "bg-[#f9f9f9] hover:bg-[#f3f3f4]"}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- exact supplied SVG */}
        <img src="/avatar-guest.svg" alt="" width={24} height={24} className="size-6 shrink-0 rounded-full" />
        <ChevronsIcon />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+12px)] z-[60] flex w-[300px] animate-[modalIn_150ms_ease-out] flex-col gap-1 overflow-hidden rounded-[20px] border border-[#f3f3f4] bg-[#f9f9f9] shadow-[0px_40px_96px_-8px_rgba(88,92,95,0.2)]"
        >
          <div className="flex flex-col items-center gap-3 bg-white px-5 py-6 text-center shadow-[0px_3px_8px_0px_rgba(0,0,0,0.05)]">
            {/* eslint-disable-next-line @next/next/no-img-element -- exact supplied SVG */}
            <img src="/avatar-guest.svg" alt="" width={56} height={56} className="size-14 rounded-full" />
            <div className="flex flex-col gap-1 tracking-[-0.1px]">
              <p className="text-lg font-medium leading-7 text-[#141414]">Welcome to MIQAT</p>
              <p className="text-sm leading-5 text-[#727272]">Create an account to place orders, track deliveries and earn points on every purchase.</p>
            </div>
            <div className="flex w-full flex-col gap-2 pt-1">
              <Link
                role="menuitem"
                href="/signup"
                onClick={() => setOpen(false)}
                className="flex h-11 items-center justify-center rounded-full bg-[#89122e] text-sm font-medium text-white transition-colors hover:bg-[#750d2e]"
              >
                Create account
              </Link>
              <Link
                role="menuitem"
                href="/login"
                onClick={() => setOpen(false)}
                className="flex h-11 items-center justify-center rounded-full border border-[#e1e4ea] bg-white text-sm font-medium text-[#181b25] transition-colors hover:bg-[#f5f7fa]"
              >
                Log in
              </Link>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-white px-4 py-3 text-xs leading-4 text-[#555463]">
            <SparkleIcon className="shrink-0 text-[#b84050]" />
            Earn 1 point for every ৳100 you spend.
          </div>
        </div>
      )}
    </div>
  );
}
