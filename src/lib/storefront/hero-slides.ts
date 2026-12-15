import type { HomepageContent } from "@/lib/content/types";

/**
 * One slide of the homepage hero slider.
 * - "cutout": a transparent PNG placed on the right, standing on the bottom edge (like the model photo).
 * - "photo": a wide photo that fills the whole hero behind the white card. Keep the subject on the
 *   right half; the left half sits behind the card. Best size 2880 × 1280 or larger.
 */
export interface HeroSlide {
  heading: string;
  subheading: string;
  cta_label: string;
  cta_href: string;
  image_url: string;
  image_alt: string;
  layout: "cutout" | "photo";
}

/**
 * Slides shown after the first one. The first slide always comes from
 * Admin → Content → Homepage → Hero. Copy rules: Bangla storefront copy,
 * no em dash, lead with the occasion, not the product word.
 */
export const EXTRA_HERO_SLIDES: HeroSlide[] = [
  {
    heading: "প্রিয়জনের জন্য,\nমনে রাখার মতো উপহার।",
    subheading: "বিয়ে, জন্মদিন কিংবা ঈদ। যত্নে সাজানো গিফট বক্সে পৌঁছে যায় আপনার শুভেচ্ছা।",
    cta_label: "উপহার বেছে নিন",
    cta_href: "/category/gift-box",
    image_url: "/home/gift-box-banner.jpg",
    image_alt: "পাথরের ওপর রাখা সোনালি ফিতা বাঁধা মেরুন গিফট বক্স",
    layout: "photo",
  },
];

/** Admin hero first, then the extra slides. */
export function heroSlides(hero: HomepageContent["hero"]): HeroSlide[] {
  return [
    {
      heading: hero.heading,
      subheading: hero.subheading,
      cta_label: hero.cta_label,
      cta_href: hero.cta_href || "/search",
      image_url: hero.image_url || "/home/hero-model.png",
      image_alt: hero.image_alt,
      layout: "cutout",
    },
    ...EXTRA_HERO_SLIDES,
  ];
}

/** How long each slide stays before the next one, in milliseconds. */
export const HERO_SLIDE_MS = 6000;
