import { BannerFrame } from "./banner-frame";
import { OfferCard } from "./offer-card";

/** Corporate gifting banner at the end of the homepage (Figma node 4648:19781). */
export function CorporateBanner() {
  return (
    <section aria-label="Corporate gifting" className="w-full bg-[#fdf1f4]">
      <BannerFrame name="corporate" alt="MIQAT watch boxes handed over as a team gift" height={640}>
        <OfferCard
          badge="Corporate gifting"
          badgeTone="maroon"
          heading={"Thank your team\nwith the gift of time."}
          sub="Genuine watches in our signature box for staff, clients and partners. Tell us the count and the date."
          subTone="grey"
          cta="Get a bulk quote"
          href="/corporate-gifts"
        />
      </BannerFrame>
    </section>
  );
}
