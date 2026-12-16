import Link from "next/link";
import {
  ArrowRight2,
  Box,
  Clock,
  Headphone,
  Location,
  MessageText,
  Profile2User,
  Refresh2,
  Sms,
  Truck,
  Wallet,
} from "@/lib/iconsax";
import { ABOUT_IMAGES } from "@/lib/storefront/about";
import { CONTACT, type ContactTopic } from "@/lib/storefront/contact";
import { WHOLESALE_LIVE, partnerHref } from "@/lib/storefront/partners";
import { PageHero, btnPrimary } from "./page-hero";
import { ContactForm } from "./contact-form";

const WAYS = [
  {
    icon: Headphone,
    label: "Call us",
    value: CONTACT.phoneDisplay,
    note: "Saturday to Thursday, 10am to 8pm",
    cta: "Call now",
    href: CONTACT.phoneHref,
  },
  {
    icon: MessageText,
    label: "WhatsApp",
    value: CONTACT.phoneDisplay,
    note: "The fastest way to reach us",
    cta: "Open WhatsApp",
    href: CONTACT.whatsappHref,
    external: true,
  },
  {
    icon: Sms,
    label: "Email",
    value: CONTACT.email,
    note: "We reply within 24 hours",
    cta: "Send an email",
    href: CONTACT.emailHref,
  },
  {
    icon: Location,
    label: "Visit us",
    value: CONTACT.address,
    note: "Please call before you come",
    cta: "Directions",
    href: CONTACT.mapsHref,
    external: true,
  },
];

const QUICK = [
  { icon: Box, label: "Track an order", href: "/account/orders" },
  { icon: Truck, label: "Delivery fee and time", href: "/faqs#faq-delivery" },
  { icon: Refresh2, label: "Returns and exchanges", href: "/returns-exchanges" },
  { icon: Wallet, label: "Payment methods", href: "/faqs#faq-payment" },
];

export function ContactView({ topic }: { topic: ContactTopic }) {
  return (
    <div className="flex w-full flex-col gap-10 px-5 pb-16 pt-6 md:gap-12 md:px-10 md:pb-20 md:pt-8 lg:px-20 lg:pb-[104px] lg:pt-10">
      <PageHero
        crumbs={[{ label: "Home", href: "/" }, { label: "Help", href: "/faqs" }, { label: "Contact" }]}
        title="We're here to help"
        description="Questions about an order, a product or a gift? Message us and a real person will reply, usually within a few hours."
        image={ABOUT_IMAGES.contactHero}
        imageAlt="A MIQAT gift box and a handwritten card"
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm leading-5 tracking-[-0.1px] text-white">
          <span className="flex items-center gap-1.5">
            <Clock size={16} variant="Linear" />
            Replies within a few hours
          </span>
          <span className="flex items-center gap-1.5">
            <Headphone size={16} variant="Linear" />
            Answered by people, not bots
          </span>
        </div>
      </PageHero>

      {/* Ways to reach us */}
      <section aria-label="Ways to reach us" className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
        {WAYS.map((w) => (
          <div key={w.label} className="flex flex-col items-start gap-4 rounded-[20px] border border-[#e1e4ea] p-6">
            <span className="flex size-12 items-center justify-center rounded-full bg-[#fdf1f4] text-[#89122e]">
              <w.icon size={24} variant="Linear" />
            </span>
            <div className="flex w-full flex-col gap-1 tracking-[-0.1px]">
              <span className="text-sm leading-5 text-[#717784]">{w.label}</span>
              <span className="break-words text-lg font-medium leading-7 text-[#181b25]">{w.value}</span>
              <span className="text-sm leading-5 text-[#525866]">{w.note}</span>
            </div>
            <a
              href={w.href}
              {...(w.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="mt-auto flex h-14 whitespace-nowrap w-full items-center justify-center rounded-full border border-[#e1e4ea] bg-white px-4 text-sm font-medium leading-5 tracking-[-0.1px] text-[#181b25] shadow-[inset_0px_-2px_0px_0px_rgba(0,0,0,0.05)] transition-colors hover:bg-[#f5f7fa]"
            >
              {w.cta}
            </a>
          </div>
        ))}
      </section>

      {/* Form + aside */}
      <div className="flex w-full flex-col items-start gap-6 lg:flex-row lg:gap-8">
        <div className="w-full min-w-0 lg:flex-1">
          <ContactForm key={topic} initialTopic={topic} />
        </div>

        <aside className="flex w-full flex-col gap-5 lg:w-[400px] lg:shrink-0">
          <div className="flex flex-col gap-4 rounded-[20px] bg-[linear-gradient(90deg,#210517_0%,#33081c_100%)] p-6 text-white md:rounded-[24px] md:p-7">
            <h2 className="flex items-center gap-[10px] text-lg font-medium leading-7 tracking-[-0.1px]">
              <Clock size={20} variant="Linear" className="text-[#e7c15c]" />
              Opening hours
            </h2>
            <dl className="flex flex-col">
              <div className="flex items-start justify-between gap-4 border-t border-white/90 py-[10px] text-base leading-6 tracking-[-0.1px]">
                <dt>Saturday to Thursday</dt>
                <dd className="font-medium">10am – 8pm</dd>
              </div>
              <div className="flex items-start justify-between gap-4 border-t border-white/90 py-[10px] text-base leading-6 tracking-[-0.1px]">
                <dt>Friday</dt>
                <dd className="text-right font-medium text-[#e7c15c]">Closed for Jumu'ah</dd>
              </div>
            </dl>
            <p className="text-sm leading-5 tracking-[-0.1px]">
              Messages sent outside these hours get a reply on the next working day.
            </p>
          </div>

          <div className="flex flex-col gap-1 rounded-[20px] bg-[#f5f7fa] p-6 md:rounded-[24px] md:p-7">
            <h2 className="pb-2 text-lg font-medium leading-7 tracking-[-0.1px] text-[#181b25]">Looking for a quick answer?</h2>
            {QUICK.map((q) => (
              <Link
                key={q.label}
                href={q.href}
                className="group flex items-center gap-3 py-3 text-base font-medium leading-6 tracking-[-0.1px] text-[#181b25]"
              >
                <q.icon size={20} variant="Linear" className="shrink-0 text-[#89122e]" />
                <span className="flex-1 group-hover:underline">{q.label}</span>
                <ArrowRight2 data-motion="slide" size={18} variant="Linear" className="text-[#525866] transition-transform group-hover:translate-x-0.5" />
              </Link>
            ))}
            <Link href="/faqs" className="text-base font-medium leading-6 tracking-[-0.1px] text-[#750d2e] underline underline-offset-2">
              See the FAQs
            </Link>
          </div>
        </aside>
      </div>

      {/* Partnerships (hidden while the wholesale page is off) */}
      {WHOLESALE_LIVE && (
      <section className="flex w-full flex-col items-start gap-6 rounded-[20px] bg-[#fdf1f4] p-6 md:rounded-[24px] md:p-10 lg:flex-row lg:items-center lg:justify-between lg:px-12">
        <div className="flex flex-col items-start gap-4 md:flex-row md:items-center md:gap-5">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-white text-[#89122e]">
            <Profile2User size={28} variant="Linear" />
          </span>
          <div className="flex max-w-[620px] flex-col gap-1.5 tracking-[-0.1px]">
            <h2 className="text-[22px] font-medium leading-8 text-[#181b25] md:text-2xl">Wholesale orders</h2>
            <p className="text-base leading-6 text-[#525866]">
              Wholesale prices and custom gift boxes for shops, online stores and corporate gifts.
            </p>
          </div>
        </div>
        <Link href={partnerHref("wholesale")} className={`${btnPrimary} shrink-0`}>
          Wholesale orders
          <ArrowRight2 data-motion="slide" size={20} variant="Linear" />
        </Link>
      </section>
      )}
    </div>
  );
}
