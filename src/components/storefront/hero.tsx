import { DEFAULT_CONTENT, type HomepageContent } from "@/lib/content/types";
import { HERO_SLIDE_MS, heroSlides } from "@/lib/storefront/hero-slides";
import { HeroSlider } from "@/components/storefront/hero-slider";

/**
 * Home hero — Figma "Section" 4333:13991 (1440 × 606), now a slider.
 * Slide 1 is the hero set in Admin → Content → Homepage; the rest come from
 * EXTRA_HERO_SLIDES in src/lib/storefront/hero-slides.ts.
 */
export function Hero({ content = DEFAULT_CONTENT.homepage.hero }: { content?: HomepageContent["hero"] }) {
  return <HeroSlider slides={heroSlides(content)} intervalMs={HERO_SLIDE_MS} />;
}
