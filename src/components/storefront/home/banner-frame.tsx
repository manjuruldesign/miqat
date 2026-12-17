import Image from "next/image";
import type { ReactNode } from "react";

/**
 * Full-width photo banner from the Figma homepage (node 4778:36129).
 * Desktop: the photo fills a 1440-wide stage and the white card sits on the left.
 * Wider screens: the whole photo scales up to the full width (same crop as 1440) and the card stays inside a centred 1440 column.
 * Tablet and mobile: the photo sits on top and the card follows below it.
 * `name` is the file stem in /public/home/banners (name.webp, name-sky.webp).
 */
export function BannerFrame({
  name,
  alt,
  height = 686,
  priority = false,
  children,
  overlay,
}: {
  name: string;
  alt: string;
  height?: 686 | 640;
  priority?: boolean;
  children: ReactNode;
  overlay?: ReactNode;
}) {
  const src = `/home/banners/${name}`;
  return (
    <div className="relative w-full overflow-hidden">
      {/* Desktop stage: 1440 by `height`, and above 1440 the photo keeps that shape and scales to the full width */}
      <div
        className="relative hidden w-full lg:block min-[1441px]:!h-auto min-[1441px]:[aspect-ratio:var(--stage-ratio)]"
        style={{ height, ["--stage-ratio" as string]: `1440 / ${height}` }}
      >
        <Image src={`${src}.webp`} alt={alt} fill priority={priority} sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 mx-auto flex max-w-[1440px] items-center pl-10 xl:pl-20">{children}</div>
        {overlay}
      </div>

      {/* Tablet and mobile: photo on top, card below on the sky */}
      <div className="relative flex flex-col lg:hidden" style={{ backgroundImage: `url(${src}-sky.webp)`, backgroundSize: "cover", backgroundPosition: "center" }}>
        <div className="relative aspect-[4/3] w-full md:aspect-[16/9]">
          <Image src={`${src}.webp`} alt={alt} fill priority={priority} sizes="100vw" className="object-cover object-[78%_center]" />
        </div>
        <div className="relative -mt-14 px-4 pb-10 md:-mt-20 md:px-10 md:pb-12">{children}</div>
        {overlay}
      </div>
    </div>
  );
}

/** White card that holds a banner's text and button. */
export function BannerCard({ children }: { children: ReactNode }) {
  return (
    <div className="flex w-full flex-col items-start gap-6 rounded-[32px] bg-white p-6 shadow-[0_8px_32px_rgba(30,29,25,0.08)] md:gap-8 md:p-10 lg:w-[660px] lg:rounded-[48px] lg:p-12 lg:shadow-none">
      {children}
    </div>
  );
}

/** Maroon pill button with an arrow. */
export function BannerButton({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      className="group inline-flex h-14 items-center gap-3 rounded-full bg-[#800039] px-7 text-base font-medium text-white transition-colors hover:bg-[#61092f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800039] focus-visible:ring-offset-2"
    >
      {label}
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden className="transition-transform group-hover:translate-x-0.5">
        <path d="M4 10h12m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </a>
  );
}
