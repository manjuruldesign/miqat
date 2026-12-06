import { getStoreConfigCached } from "@/lib/settings/store";
import { telHref } from "@/lib/settings/types";
import { MiqatLogo } from "@/components/icons";
import Link from "next/link";
import { Call, Location, Sms } from "@/lib/iconsax";

/** Footer link targets for pages that exist; the rest stay as placeholders. */
const FOOTER_HREFS: Record<string, string> = {
  "Help center": "/faqs",
  "Track your order": "/account/orders",
  "Returns & refunds": "/returns-exchanges",
  "Shipping information": "/terms#delivery",
  "Contact support": "/contact",
  "Join the affiliate program": "/partner-with-us/affiliate-program",
  "Become a MIQAT partner": "/partner-with-us/become-a-partner",
  "Wholesale inquiries": "/partner-with-us/wholesale",
  "Press inquiries": "/partner-with-us/press",
  "Supplier inquiries": "/partner-with-us/supplier",
  FAQs: "/faqs",
  "Our story": "/our-story",
  Journal: "/journal",
  "Terms of service": "/terms",
  "Privacy policy": "/privacy-policy",
};

const LINK_COLUMNS = [
  {
    title: "Customer care",
    links: ["Help center", "Track your order", "Returns & refunds", "Shipping information", "Contact support"],
  },
  {
    title: "Shop",
    links: [] as string[], // filled from Admin → Products → Categories
  },
  {
    title: "About us",
    links: ["Our story", "Journal", "FAQs"],
  },
  {
    title: "Partner with us",
    links: [
      "Join the affiliate program",
      "Become a MIQAT partner",
      "Wholesale inquiries",
      "Press inquiries",
      "Supplier inquiries",
    ],
  },
];

function SocialIcon({ path }: { path: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d={path} />
    </svg>
  );
}

const SOCIAL_ICONS = [
  { label: "Facebook", href: "https://www.facebook.com/miqat", path: "M13.5 21v-8h2.7l.4-3.3h-3.1V7.6c0-1 .3-1.6 1.7-1.6h1.5V3c-.3 0-1.4-.1-2.6-.1-2.6 0-4.4 1.6-4.4 4.5v2.3H7v3.3h2.7V21h3.8z" },
  { label: "Instagram", href: "https://www.instagram.com/miqat.bd/", path: "M12 2.2c2.7 0 3 0 4 .1 1 .1 1.7.2 2.3.5.6.2 1.1.6 1.6 1.1.5.5.8 1 1.1 1.6.2.6.4 1.3.5 2.3.1 1 .1 1.3.1 4s0 3-.1 4c-.1 1-.2 1.7-.5 2.3-.2.6-.6 1.1-1.1 1.6-.5.5-1 .8-1.6 1.1-.6.2-1.3.4-2.3.5-1 .1-1.3.1-4 .1s-3 0-4-.1c-1-.1-1.7-.2-2.3-.5a4.3 4.3 0 0 1-1.6-1.1 4.3 4.3 0 0 1-1.1-1.6c-.2-.6-.4-1.3-.5-2.3-.1-1-.1-1.3-.1-4s0-3 .1-4c.1-1 .2-1.7.5-2.3.2-.6.6-1.1 1.1-1.6.5-.5 1-.8 1.6-1.1.6-.2 1.3-.4 2.3-.5 1-.1 1.3-.1 4-.1zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4zm5.2-8.4a1.2 1.2 0 1 1-2.4 0 1.2 1.2 0 0 1 2.4 0z" },
  { label: "TikTok", href: "https://www.tiktok.com/miqat.bd", path: "M16.6 2h-3.2v13.6a2.7 2.7 0 1 1-2-2.6V9.6a6 6 0 1 0 5.2 5.9V8.4a7.6 7.6 0 0 0 4.4 1.4V6.6a4.4 4.4 0 0 1-4.4-4.4z" },
  { label: "YouTube", href: "https://www.youtube.com/@miqatbd", path: "M21.6 7.4a2.8 2.8 0 0 0-2-2C17.9 5 12 5 12 5s-5.9 0-7.6.4a2.8 2.8 0 0 0-2 2A29 29 0 0 0 2 12a29 29 0 0 0 .4 4.6 2.8 2.8 0 0 0 2 2C6.1 19 12 19 12 19s5.9 0 7.6-.4a2.8 2.8 0 0 0 2-2A29 29 0 0 0 22 12a29 29 0 0 0-.4-4.6zM10 15V9l5.2 3L10 15z" },
];

export async function Footer() {
  const { business: b, menu } = await getStoreConfigCached();
  const columns = LINK_COLUMNS.map((c) =>
    c.title === "Shop" ? { ...c, links: menu.map((m) => m.label) } : c
  ).filter((c) => c.links.length > 0);
  const hrefs: Record<string, string> = { ...FOOTER_HREFS, ...Object.fromEntries(menu.map((m) => [m.label, `/category/${m.slug}`])) };
  const place = [b.address, b.city, "Bangladesh"].filter(Boolean).join(", ");
  const socialHref: Record<string, string> = { Facebook: b.facebook, Instagram: b.instagram, TikTok: b.tiktok, YouTube: b.youtube };
  return (
    <footer className="w-full bg-[var(--color-greyscale-900,#0c0a20)] px-5 pt-12 md:px-10 md:pt-16 lg:px-20">
      <div className="flex flex-col gap-10 border-b border-white/10 pb-12 md:pb-16 lg:flex-row lg:gap-20">
        <div className="flex w-full flex-col gap-6 lg:w-[340px] lg:shrink-0">
          <Link href="/" aria-label="MIQAT home" className="block w-fit">
            <MiqatLogo height={48.5} />
          </Link>
          <p className="text-base text-[var(--color-text-disabled,#99a0ae)]">
            Islamic lifestyle, thoughtfully curated. Everyday products for a
            meaningful Muslim life from Bangladesh.
          </p>
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-[10px] text-sm text-[var(--color-text-disabled,#99a0ae)]">
              <Call size={18} variant="Linear" />
              <a href={telHref(b.phone)} className="hover:text-white">{b.phone}</a>
            </div>
            <div className="flex items-center gap-[10px] text-sm text-[var(--color-text-disabled,#99a0ae)]">
              <Sms size={18} variant="Linear" />
              <a href={`mailto:${b.email}`} className="hover:text-white">{b.email}</a>
            </div>
            <div className="flex items-center gap-[10px] text-sm text-[var(--color-text-disabled,#99a0ae)]">
              <Location size={18} variant="Linear" />
              {place}
            </div>
          </div>
          <div className="flex gap-3">
            {SOCIAL_ICONS.filter((icon) => (socialHref[icon.label] ?? icon.href)).map((icon) => (
              <a
                key={icon.label}
                href={socialHref[icon.label] || icon.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`MIQAT on ${icon.label} (opens in a new tab)`}
                className="flex size-10 items-center justify-center rounded-full bg-[#201e35] text-white transition-colors hover:bg-[#2c2947]"
              >
                <SocialIcon path={icon.path} />
              </a>
            ))}
          </div>
        </div>

        <div className="grid flex-1 grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4 lg:flex lg:justify-between lg:gap-8">
          {columns.map((column) => (
            <div key={column.title} className="flex flex-col gap-4">
              <p className="text-base font-medium text-white">{column.title}</p>
              <div className="flex flex-col gap-3">
                {column.links.map((link) => (
                  <Link
                    key={link}
                    href={hrefs[link] ?? "#"}
                    className="text-sm text-[var(--color-text-disabled,#99a0ae)] hover:text-white"
                  >
                    {link}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col-reverse items-start gap-4 py-6 md:flex-row md:items-center md:justify-between">
        <p className="text-sm text-[var(--color-text-disabled,#99a0ae)]">
          © 2026 {b.name}. All rights reserved.
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-[var(--color-text-disabled,#99a0ae)]">
          <Link href="/privacy-policy" className="hover:text-white">Privacy policy</Link>
          <span className="size-[6px] rounded-full bg-[var(--color-text-disabled,#99a0ae)]" />
          <Link href="/returns-exchanges" className="hover:text-white">Returns &amp; exchanges</Link>
          <span className="size-[6px] rounded-full bg-[var(--color-text-disabled,#99a0ae)]" />
          <Link href="/terms" className="hover:text-white">Terms &amp; conditions</Link>
        </div>
      </div>
    </footer>
  );
}
