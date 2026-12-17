import { getStoreConfigCached } from "@/lib/settings/store";
import { telHref } from "@/lib/settings/types";
import Link from "next/link";
import { WHOLESALE_LIVE } from "@/lib/storefront/partners";
import { Call, Location, Sms } from "@/lib/iconsax";

/** Footer link targets for pages that exist; the rest stay as placeholders. */
const FOOTER_HREFS: Record<string, string> = {
  "FAQs": "/faqs",
  "Track your order": "/account/orders",
  "Delivery info": "/terms#delivery",
  "Contact": "/contact",
  "Our story": "/our-story",
  "Wholesale orders": "/partner-with-us/wholesale",
  "Privacy policy": "/privacy-policy",
  "Returns & exchanges": "/returns-exchanges",
  "Terms": "/terms",
};

// Journal and most partner pages are left out until there is content and demand for them.
const SHOP = "Shop";
const LINK_COLUMNS = [
  {
    title: SHOP,
    links: [] as string[], // filled from Admin → Products → Categories
  },
  {
    title: "MIQAT",
    // Wholesale link shows only while its page is live (see LIVE_PARTNER_KINDS).
    links: ["Our story", ...(WHOLESALE_LIVE ? ["Wholesale orders"] : []), "Privacy policy", "Returns & exchanges", "Terms"],
  },
  {
    // Returns live under MIQAT (Returns & exchanges), so it is not repeated here.
    title: "Customer care",
    links: ["FAQs", "Track your order", "Delivery info", "Contact"],
  },
];

function SocialIcon({ path }: { path: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d={path} />
    </svg>
  );
}

/** MIQAT Latin wordmark, as in the Figma footer (the same shape is used small at the top and large and faded at the bottom). */
const WORDMARK_PATH =
  "M0.852539 71.7559C23.6545 72.6412 49.8576 71.9411 72.9014 71.8594L72.9707 269.148C52.76 268.101 21.2926 269.018 0.320312 269.043L0.286133 137.892C0.283863 121.738 -0.643414 86.7751 0.852539 71.7559ZM214.015 0.729492C255.561 0.693166 301.725 -6.60569 333.712 25.7715C365.948 58.402 359.134 97.1474 359.104 139.384L359.108 268.932L286.438 269.056L286.513 205.833L286.635 132.447C286.65 121.032 287.263 107.122 286.238 96.0078C283.268 63.8018 235.679 73.3987 214.353 71.6621C215.559 95.0009 214.981 121.988 214.996 145.659L215.021 268.937C191.937 269.321 167.557 268.969 144.379 268.962L144.544 156.906C144.561 137.588 145.261 117.211 143.482 98.1113C140.429 65.3451 96.9178 72.1771 73.041 71.6152C72.8969 47.9324 72.9306 24.2481 73.1406 0.566406C103.391 2.82166 138.567 -4.61842 167.344 9.44824C193.02 21.9985 205.15 41.5841 214.512 67.3838C213.813 45.1731 213.647 22.9481 214.015 0.729492ZM468.229 269.017H400.851V0.00292969H468.229V269.017ZM638.871 0.00292969C717.829 0.00292969 778.933 45.6323 778.933 122.606C778.933 173.393 746.794 211.087 713.068 223.784V224.577C734.494 223.387 763.855 221.8 778.933 220.213V269.017H638.871C559.913 269.016 498.811 218.626 498.811 133.319C498.811 49.6001 559.913 0.00304472 638.871 0.00292969ZM1094.14 269.017H1016.05L997.652 214.232H890.129L871.731 269.017H803.048L906.892 0.00292969H990.293L1094.14 269.017ZM1280.01 52.7432H1203.96V269.017H1136.92V52.7432H1060.46V0.00292969H1280.01V52.7432ZM638.871 51.1875C599.591 51.1876 566.262 81.7387 566.262 133.716C566.262 186.487 599.591 217.832 638.871 217.832C678.548 217.832 711.48 186.487 711.48 133.716C711.48 81.7386 678.548 51.1875 638.871 51.1875ZM904.029 172.531H983.752L944.096 54.7871H943.277L904.029 172.531Z";

function FooterLogo() {
  return (
    <svg width="152" height="32" viewBox="0 0 1281 270" fill="none" role="img" aria-label="MIQAT">
      <path d={WORDMARK_PATH} fill="white" />
    </svg>
  );
}

function BigWordmark() {
  return (
    <svg viewBox="0 0 1280 270" fill="none" aria-hidden className="block h-auto w-full">
      <path d={WORDMARK_PATH} fill="url(#footer-wordmark-fade)" fillOpacity="0.1" />
      <defs>
        <linearGradient id="footer-wordmark-fade" x1="640" y1="198.18" x2="640" y2="0" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1E1D19" />
          <stop offset="1" stopColor="white" />
        </linearGradient>
      </defs>
    </svg>
  );
}

const SOCIAL_ICONS = [
  { label: "TikTok", href: "https://www.tiktok.com/miqat.bd", path: "M16.6 2h-3.2v13.6a2.7 2.7 0 1 1-2-2.6V9.6a6 6 0 1 0 5.2 5.9V8.4a7.6 7.6 0 0 0 4.4 1.4V6.6a4.4 4.4 0 0 1-4.4-4.4z" },
  { label: "Instagram", href: "https://www.instagram.com/miqat.bd/", path: "M12 2.2c2.7 0 3 0 4 .1 1 .1 1.7.2 2.3.5.6.2 1.1.6 1.6 1.1.5.5.8 1 1.1 1.6.2.6.4 1.3.5 2.3.1 1 .1 1.3.1 4s0 3-.1 4c-.1 1-.2 1.7-.5 2.3-.2.6-.6 1.1-1.1 1.6-.5.5-1 .8-1.6 1.1-.6.2-1.3.4-2.3.5-1 .1-1.3.1-4 .1s-3 0-4-.1c-1-.1-1.7-.2-2.3-.5a4.3 4.3 0 0 1-1.6-1.1 4.3 4.3 0 0 1-1.1-1.6c-.2-.6-.4-1.3-.5-2.3-.1-1-.1-1.3-.1-4s0-3 .1-4c.1-1 .2-1.7.5-2.3.2-.6.6-1.1 1.1-1.6.5-.5 1-.8 1.6-1.1.6-.2 1.3-.4 2.3-.5 1-.1 1.3-.1 4-.1zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4zm5.2-8.4a1.2 1.2 0 1 1-2.4 0 1.2 1.2 0 0 1 2.4 0z" },
  { label: "Facebook", href: "https://www.facebook.com/miqat", path: "M13.5 21v-8h2.7l.4-3.3h-3.1V7.6c0-1 .3-1.6 1.7-1.6h1.5V3c-.3 0-1.4-.1-2.6-.1-2.6 0-4.4 1.6-4.4 4.5v2.3H7v3.3h2.7V21h3.8z" },
];

export async function Footer() {
  const { business: b, menu } = await getStoreConfigCached();
  const columns = LINK_COLUMNS.map((c) =>
    c.title === SHOP ? { ...c, links: menu.map((m) => m.label) } : c
  ).filter((c) => c.links.length > 0);
  const hrefs: Record<string, string> = { ...FOOTER_HREFS, ...Object.fromEntries(menu.map((m) => [m.label, `/category/${m.slug}`])) };
  const place = [b.address, b.city, "Bangladesh"].filter(Boolean).join(", ");
  const socialHref: Record<string, string> = { Facebook: b.facebook, Instagram: b.instagram, TikTok: b.tiktok, YouTube: b.youtube };
  const muted = "text-white/70 transition-colors hover:text-white";
  return (
    <footer className="w-full overflow-hidden bg-[#1e1d19] px-5 pt-12 md:px-10 lg:px-20 lg:pt-[84px]">
      <div className="mx-auto w-full max-w-[1280px]">
        {/* Brand on the left, link columns to its right (stacked on mobile), as in the Figma footer */}
        <div className="flex flex-col gap-9 lg:flex-row lg:gap-[100px]">
          <div className="flex flex-col gap-7 lg:w-[360px] lg:shrink-0 lg:gap-20">
            <div className="flex flex-col gap-4">
              <Link href="/" aria-label="MIQAT home" className="block w-fit">
                <FooterLogo />
              </Link>
              <p className="max-w-[340px] text-[15px] leading-6 text-white/80">
                Genuine watches, chosen
                <br />
                with care and checked by hand.
              </p>
            </div>
            <div className="flex flex-col gap-3 text-sm leading-[22px] text-white/70">
              <a href={telHref(b.phone)} className="flex w-fit items-center gap-2.5 transition-colors hover:text-white">
                <Call size={18} variant="Linear" />
                {b.phone}
              </a>
              <a href={`mailto:${b.email}`} className="flex w-fit items-center gap-2.5 transition-colors hover:text-white">
                <Sms size={18} variant="Linear" />
                {b.email}
              </a>
              <span className="flex items-center gap-2.5">
                <Location size={18} variant="Linear" />
                {place}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-12 md:flex-row md:gap-16 lg:gap-[150px]">
            {columns.map((column) => (
              <div key={column.title} className="flex flex-col gap-3.5">
                <p className="text-sm font-medium leading-[22px] text-white">{column.title}</p>
                {column.links.map((link) => (
                  <Link key={link} href={hrefs[link] ?? "#"} className={`w-fit text-sm leading-[22px] ${muted}`}>
                    {link}
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Big faded wordmark. On desktop the divider and bottom row sit over its lower part; on mobile they come after it. */}
        <div className="relative mt-5 lg:mt-[55px]">
          <BigWordmark />
          <div className="mt-2 border-t border-white/[0.12] pb-6 pt-6 lg:absolute lg:inset-x-0 lg:bottom-0 lg:mt-0">
            <div className="flex flex-col gap-4 lg:h-9 lg:flex-row lg:items-center lg:justify-between">
              <p className="text-[13px] leading-5 text-white/60">© 2026 {b.name}. All rights reserved.</p>
              <div className="flex gap-3">
                {SOCIAL_ICONS.filter((icon) => (socialHref[icon.label] ?? icon.href)).map((icon) => (
                  <a
                    key={icon.label}
                    href={socialHref[icon.label] || icon.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${icon.label} (opens in a new tab)`}
                    className="flex size-9 items-center justify-center rounded-full bg-white/[0.08] text-white transition-colors hover:bg-white/15"
                  >
                    <SocialIcon path={icon.path} />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
