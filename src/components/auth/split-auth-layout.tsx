import Image from "next/image";

/**
 * Split-screen auth layout — Figma "English/Signup/Default" and
 * "English/Signin/Default" (nodes 4010:15235 / 4035:6347).
 *
 * Left: full-bleed hero photo (rounded 24px) with title + description baked
 * into the exported image (the photo and its overlaid copy are a single
 * flattened Figma layer, so one shared screenshot serves both Signup and
 * Signin — their hero copy is identical in the design).
 * Right: centered 480px form card.
 */
export function SplitAuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen w-full items-center bg-white">
      <div className="hidden h-screen flex-1 items-center justify-center p-6 lg:flex">
        <div className="relative h-full w-full overflow-hidden rounded-[var(--radius-3xl,24px)]">
          <Image
            src="/auth-hero.jpg"
            alt="A thoughtful way to embrace your Islamic lifestyle."
            fill
            sizes="50vw"
            className="object-cover"
            priority
          />
        </div>
      </div>
      <div className="flex min-h-screen flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <div className="flex w-full max-w-[480px] flex-col items-center gap-8 rounded-[32px] bg-white px-4 pt-10 pb-8 sm:px-8">
          {children}
        </div>
      </div>
    </main>
  );
}
