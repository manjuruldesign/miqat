import Link from "next/link";
import {
  ArrowRight2,
  Book,
  Box,
  HappyEmoji,
  Heart,
  Moon,
  ShieldTick,
  ShoppingCart,
  Star,
  Truck,
} from "@/lib/iconsax";
import { ABOUT_IMAGES, STORY_CARRY, STORY_STEPS, STORY_VALUES } from "@/lib/storefront/about";
import { ImageSlot } from "./image-slot";
import { Eyebrow, PageHero, btnPrimary, btnSecondary } from "./page-hero";

const VALUE_ICONS = { heart: Heart, shield: ShieldTick, star: Star, moon: Moon } as const;
const STEP_ICONS = { book: Book, shield: ShieldTick, box: Box, truck: Truck } as const;

const h2 =
  "font-display text-[28px] font-medium leading-9 tracking-[-0.1px] text-[#181b25] md:text-[32px] md:leading-10 lg:text-[36px] lg:leading-[44px]";
const lead = "text-base leading-7 tracking-[-0.1px] text-[#525866] md:text-lg";

function SplitSection({
  eyebrow,
  title,
  paragraphs,
  image,
  imageAlt,
  imageFirst,
}: {
  eyebrow: string;
  title: string;
  paragraphs: string[];
  image: string | null;
  imageAlt: string;
  imageFirst?: boolean;
}) {
  return (
    <section className="flex w-full flex-col items-center gap-8 md:gap-10 lg:flex-row lg:gap-20">
      <ImageSlot
        src={image}
        alt={imageAlt}
        className={`aspect-[7/6] w-full shrink-0 rounded-[20px] md:aspect-[16/10] lg:aspect-auto lg:h-[480px] lg:w-[560px] lg:rounded-[24px] ${
          imageFirst ? "" : "lg:order-2"
        }`}
        sizes="(min-width: 1024px) 560px, 100vw"
      />
      <div className="flex w-full min-w-0 flex-1 flex-col items-start gap-5">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className={h2}>{title}</h2>
        {paragraphs.map((p) => (
          <p key={p} className={lead}>
            {p}
          </p>
        ))}
      </div>
    </section>
  );
}

export function OurStory() {
  return (
    <div className="flex w-full flex-col gap-16 px-5 pb-16 pt-6 md:gap-20 md:px-10 md:pb-20 md:pt-8 lg:gap-[104px] lg:px-20 lg:pb-[104px] lg:pt-10">
      <PageHero
        crumbs={[{ label: "Home", href: "/" }, { label: "Our story" }]}
        title="Genuine watches, chosen with care"
        description="MIQAT is a curated store for genuine brand watches. Every piece is checked by hand and delivered all over Bangladesh."
        image={ABOUT_IMAGES.storyHero}
        imageAlt="A watch from MIQAT on a wooden table"
      >
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Link href="/search" className={btnPrimary}>
            Shop the collection
            <HappyEmoji size={20} variant="Linear" />
          </Link>
        </div>
      </PageHero>

      <SplitSection
        imageFirst
        eyebrow="Why “MIQAT”"
        title="A place to pause and set your intention"
        paragraphs={[
          "Miqat is the set place where pilgrims stop before Hajj and Umrah. They put on ihram, slow down and renew their intention.",
          "A watch does the same job every day. It keeps your time, and it reminds you that time is worth keeping well. That is why we sell watches, and why we chose the name.",
        ]}
        image={ABOUT_IMAGES.storyWhyMiqat}
        imageAlt="A watch on a wrist"
      />

      <SplitSection
        eyebrow="Why we started"
        title="No more guessing if it's real"
        paragraphs={[
          "Buying a watch online in Bangladesh often means guessing. Is it the real brand? Does it look like the photo? Will it still run next month?",
          "MIQAT started in Shyamnagar, Satkhira, with a simple idea: a short list of genuine watches, described honestly and checked by hand before they reach you.",
        ]}
        image={ABOUT_IMAGES.storyWhyStarted}
        imageAlt="A watch in the MIQAT gift box"
      />

      {/* What we stand for */}
      <section className="flex w-full flex-col items-center gap-8 md:gap-10">
        <div className="flex flex-col items-center gap-3 text-center">
          <Eyebrow>Our values</Eyebrow>
          <h2 className={h2}>What we stand by</h2>
        </div>
        <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {STORY_VALUES.map((v) => {
            const Icon = VALUE_ICONS[v.icon];
            return (
              <div key={v.title} className="flex flex-col items-start gap-4 rounded-[20px] bg-[#f5f7fa] p-6 lg:p-7">
                <span className="flex size-12 items-center justify-center rounded-full bg-white text-[var(--color-brand-background,#89122e)]">
                  <Icon size={24} variant="Linear" />
                </span>
                <h3 className="text-xl font-medium leading-[30px] tracking-[-0.1px] text-[#181b25]">{v.title}</h3>
                <p className="text-base leading-6 tracking-[-0.1px] text-[#525866]">{v.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* What we carry */}
      <section className="flex w-full flex-col gap-6 md:gap-8">
        <div className="flex w-full items-end justify-between gap-4">
          <div className="flex flex-col items-start gap-3">
            <Eyebrow>Collection</Eyebrow>
            <h2 className={h2}>What we sell</h2>
          </div>
          <Link
            href="/search"
            className="shrink-0 text-base font-medium leading-6 tracking-[-0.1px] text-[#181b25] underline underline-offset-2 hover:text-[var(--color-brand-background,#89122e)]"
          >
            See all
          </Link>
        </div>
        <div className="grid w-full grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-4 md:gap-4 lg:grid-cols-4">
          {STORY_CARRY.map((c) => (
            <Link key={c.title} href={c.href} className="group flex min-w-0 flex-col gap-3">
              <ImageSlot
                src={ABOUT_IMAGES[c.image]}
                alt={c.title}
                className="aspect-[4/5] w-full rounded-2xl transition-transform group-hover:scale-[0.98] lg:aspect-auto lg:h-[240px]"
                sizes="(min-width: 1024px) 200px, 50vw"
              />
              <div className="flex flex-col gap-0.5 tracking-[-0.1px]">
                <span className="text-base font-medium leading-6 text-[#181b25]">{c.title}</span>
                <span className="text-sm leading-5 text-[#717784]">{c.text}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* How an order reaches you */}
      <section className="flex w-full flex-col gap-8 rounded-[20px] bg-[#fdf1f4] p-6 md:gap-10 md:rounded-[24px] md:p-10 lg:p-14">
        <div className="flex flex-col items-start gap-3">
          <Eyebrow>From us to you</Eyebrow>
          <h2 className={h2}>How your order reaches you</h2>
        </div>
        <ol className="grid w-full grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {STORY_STEPS.map((s, i) => {
            const Icon = STEP_ICONS[s.icon];
            const last = i === STORY_STEPS.length - 1;
            return (
              <li key={s.title} className="flex flex-col items-start gap-[14px]">
                <div className="flex w-full items-center gap-3">
                  <span className="flex size-[52px] shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-background,#89122e)] text-white">
                    <Icon size={24} variant="Linear" />
                  </span>
                  {!last && <span aria-hidden className="hidden h-px flex-1 bg-[#f2a39e] lg:block" />}
                </div>
                <span className="text-sm font-medium leading-5 tracking-[-0.1px] text-[#750d2e]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="text-xl font-medium leading-[30px] tracking-[-0.1px] text-[#181b25]">{s.title}</h3>
                <p className="max-w-[240px] text-base leading-6 tracking-[-0.1px] text-[#525866]">{s.text}</p>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Intention */}
      <section className="flex w-full flex-col items-center gap-5 rounded-[20px] bg-[linear-gradient(90deg,#210517_0%,#33081c_100%)] px-6 py-14 text-center md:rounded-[24px] md:px-16 md:py-20 lg:px-[120px]">
        <Moon size={32} variant="Linear" className="text-[#e7c15c]" />
        <blockquote className="font-display text-[24px] font-medium leading-8 tracking-[-0.1px] text-white md:text-[30px] md:leading-[38px] lg:text-[36px] lg:leading-[44px]">
          “The deeds most loved by Allah are those done regularly, even if they are small.”
        </blockquote>
        <cite className="text-base font-medium not-italic leading-6 tracking-[-0.1px] text-[#e7c15c]">
          Sahih al-Bukhari 6464
        </cite>
        <p className="text-base leading-7 tracking-[-0.1px] text-white md:text-lg">
          We think about time the same way: small moments, kept well.
        </p>
      </section>

      {/* CTA */}
      <section className="flex w-full flex-col items-start gap-6 rounded-[20px] border border-[#e1e4ea] p-6 md:rounded-[24px] md:p-10 lg:flex-row lg:items-center lg:justify-between lg:px-14 lg:py-12">
        <div className="flex max-w-[620px] flex-col gap-2 tracking-[-0.1px]">
          <h2 className="font-display text-[26px] font-medium leading-[34px] text-[#181b25] md:text-[30px] md:leading-[38px]">
            Find your next watch
          </h2>
          <p className={lead}>
            Browse the collection, or create an account to hear about new arrivals first.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/signup" className={btnSecondary}>
            Create account
            <ArrowRight2 data-motion="slide" size={20} variant="Linear" />
          </Link>
          <Link href="/search" className={btnPrimary}>
            <ShoppingCart size={20} variant="Linear" />
            Shop the collection
          </Link>
        </div>
      </section>
    </div>
  );
}
