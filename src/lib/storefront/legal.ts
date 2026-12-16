/**
 * Copy for the three legal pages, taken verbatim from the Figma "Other pages"
 * section (node 4403:23357). Draft copy — see claude/legal-pages-copy.md in
 * the Miqat project: have it reviewed by a Bangladeshi lawyer before relying
 * on it.
 */

export type LegalSlug = "privacy-policy" | "returns-exchanges" | "terms";

/** A paragraph, or a bullet; bullets may lead with a bold label ("Label — rest"). */
export type LegalBlock = { kind: "p"; text: string } | { kind: "li"; label?: string; text: string };

export type LegalSection = { id: string; title: string; blocks: LegalBlock[] };

export type ShortIcon = "lock" | "card" | "truck" | "sms" | "clock" | "shield" | "wallet" | "box" | "bag" | "money" | "award";

export type LegalDoc = {
  slug: LegalSlug;
  title: string;
  intro: string;
  updated: string;
  readTime: string;
  shortVersion: { icon: ShortIcon; text: string }[];
  /** Returns page only: the steps + table blocks that come before the numbered sections. */
  extras?: boolean;
  sections: LegalSection[];
  stillQuestions: string;
};

export const LEGAL_NAV: { slug: LegalSlug; label: string }[] = [
  { slug: "privacy-policy", label: "Privacy policy" },
  { slug: "returns-exchanges", label: "Returns & exchanges" },
  { slug: "terms", label: "Terms & conditions" },
];

const p = (text: string): LegalBlock => ({ kind: "p", text });
const li = (text: string, label?: string): LegalBlock => ({ kind: "li", text, label });

export const RETURN_STEPS = [
  { icon: "bag" as const, title: "Request it", text: "Within 7 days of delivery, from My orders, or by call or WhatsApp." },
  { icon: "box" as const, title: "Pack it", text: "With the original packaging, tags, box and any free gifts." },
  { icon: "truck" as const, title: "We collect it", text: "A courier picks it up from your address within 3 working days." },
  { icon: "wallet" as const, title: "Refund or exchange", text: "We check it and refund or exchange within 7 working days." },
];

export const RETURNABLE_ITEMS: { item: string; status: "yes" | "partial" | "no"; label: string; condition: string }[] = [
  { item: "Panjabi", status: "yes", label: "Yes", condition: "Unworn, unwashed, with tags" },
  { item: "Watches", status: "yes", label: "Yes", condition: "Unworn, with protective film and box" },
  { item: "Attar", status: "partial", label: "Sealed only", condition: "Seal and box unopened" },
  { item: "Gift box", status: "partial", label: "Unopened only", condition: "Everything inside unused" },
  { item: "Named or custom items (e.g. nikahnama)", status: "no", label: "No", condition: "Unless faulty" },
];

export const LEGAL_DOCS: Record<LegalSlug, LegalDoc> = {
  "privacy-policy": {
    slug: "privacy-policy",
    title: "Privacy policy",
    intro:
      "What we collect when you shop at MIQAT, why we collect it and how we keep it safe, in plain words so you know exactly where you stand.",
    updated: "1 December 2026",
    readTime: "6 min read",
    shortVersion: [
      { icon: "lock", text: "We never sell your personal data." },
      { icon: "card", text: "bKash payments happen on bKash's secure page. We never see your PIN or OTP." },
      { icon: "truck", text: "Couriers only get what they need to deliver." },
      { icon: "sms", text: "You can stop offers by email or SMS at any time." },
    ],
    sections: [
      {
        id: "who-we-are",
        title: "Who we are",
        blocks: [
          p("MIQAT is an Islamic lifestyle brand based in Shyamnagar, Satkhira. We sell panjabis, watches, attar and gift boxes online."),
          p("This policy explains how we use your personal data when you visit our website, create an account or place an order."),
        ],
      },
      {
        id: "information-we-collect",
        title: "Information we collect",
        blocks: [
          li("Your name, email, phone number and password.", "Account details"),
          li("Delivery address, district, area, delivery notes and the products you buy.", "Order and delivery details"),
          li("Payment method and transaction ID. You enter your bKash PIN or OTP on bKash's own page, so we never see it.", "Payment details"),
          li("Reviews, uploaded photos and messages you send our team.", "Reviews and messages"),
          li("Browser type, the pages you visit and the products you view or add to your cart, through cookies.", "Device and usage data"),
        ],
      },
      {
        id: "how-we-use-it",
        title: "How we use it",
        blocks: [
          li("To process, confirm and deliver orders, including cash on delivery confirmation calls."),
          li("To run your account, order history and wishlist."),
          li("For returns, refunds and customer support."),
          li("To send order updates by SMS, email or WhatsApp."),
          li("To send news of offers and new products, only if you agree."),
          li("To prevent fraud and keep the store safe."),
          li("To understand what works and improve our products and site."),
        ],
      },
      {
        id: "who-we-share-it-with",
        title: "Who we share it with",
        blocks: [
          p("We never sell or rent your personal data. We only share what's needed:"),
          li("Your name, phone number and address, to deliver your order.", "Courier partners"),
          li("bKash, to process payments.", "Payment providers"),
          li("The hosting, email, SMS and analytics tools we run the store with. They may use your data only to provide their service to us.", "Service providers"),
          li("When the law requires it.", "Authorities"),
        ],
      },
      {
        id: "cookies",
        title: "Cookies",
        blocks: [
          p("We use essential cookies to keep you logged in and remember your cart, and analytics cookies to understand how the site is used. You can turn cookies off in your browser settings, but some features, including checkout, may not work properly."),
        ],
      },
      {
        id: "how-long-we-keep-it",
        title: "How long we keep it",
        blocks: [
          p("We keep account details while your account is open. We keep order records as long as accounting, tax and legal reasons require. If you delete your account, we delete or anonymise your personal data unless the law requires us to keep it."),
        ],
      },
      {
        id: "how-we-protect-it",
        title: "How we protect it",
        blocks: [
          p("Our site uses HTTPS encryption, only staff who need it can see customer data, and payments go through secure payment partners. No online service is completely risk-free, so please keep your password private."),
        ],
      },
      {
        id: "your-choices-and-rights",
        title: "Your rights",
        blocks: [
          li("See and update your details at any time from My account."),
          li("Ask for a copy of the data we hold about you."),
          li("Ask us to correct or delete your data."),
          li("Stop offers from the link in any email, or by replying STOP to our SMS."),
          p("To make a request, email hellomiqat@gmail.com. We'll reply within 7 working days."),
        ],
      },
      {
        id: "children",
        title: "Children",
        blocks: [
          p("MIQAT is not for children under 13, and we don't knowingly collect their data. If you think a child has given us their details, tell us and we'll delete them."),
        ],
      },
      {
        id: "changes-to-this-policy",
        title: "Changes to this policy",
        blocks: [p("If we make an important change, we'll update the date at the top of this page and email account holders.")],
      },
    ],
    stillQuestions: "Email hellomiqat@gmail.com or call +880 1848-302978. We answer privacy requests within 7 working days.",
  },

  "returns-exchanges": {
    slug: "returns-exchanges",
    title: "Returns & exchanges",
    intro: "We check every order by hand before it ships. If something still isn't right, here's how we fix it.",
    updated: "1 December 2026",
    readTime: "5 min read",
    shortVersion: [
      { icon: "clock", text: "You can ask for a return or exchange within 7 days of delivery." },
      { icon: "shield", text: "Damaged or wrong item? We pay for the return pickup." },
      { icon: "wallet", text: "We process refunds within 7 working days of receiving the return." },
      { icon: "box", text: "Opened attar and custom items can't be returned unless faulty." },
    ],
    extras: true,
    sections: [
      {
        id: "our-promise",
        title: "Our promise",
        blocks: [
          p("If something isn't right with your order, we'll put it right. This policy explains how returns, exchanges and refunds work. It does not affect your rights under the Consumer Rights Protection Act, 2009."),
        ],
      },
      {
        id: "return-window",
        title: "Return window",
        blocks: [
          p("You can ask for a return or exchange within 7 days of delivery. If an item is damaged, faulty or wrong, tell us within 48 hours of delivery so we can fix it quickly."),
        ],
      },
      {
        id: "damaged-faulty-or-wrong-items",
        title: "Damaged, faulty or wrong items",
        blocks: [
          li("Send your order number and photos of the item and packaging. An unboxing video helps us sort it faster.", "Tell us within 48 hours"),
          li("We collect the item at no cost to you.", "Free pickup"),
          li("A replacement, or a full refund including delivery.", "Your choice"),
        ],
      },
      {
        id: "change-of-mind",
        title: "Change of mind",
        blocks: [
          p("You can return eligible items in their original condition within 7 days. The original delivery fee isn't refunded, and a ৳120 pickup fee comes off the refund."),
        ],
      },
      {
        id: "exchanges",
        title: "Exchanges",
        blocks: [
          p("Subject to stock, you can exchange panjabis and watches for another size or colour. The first exchange on each order is free. If the new item costs more, you pay the difference; if it costs less, we refund the difference."),
        ],
      },
      {
        id: "refunds",
        title: "Refunds",
        blocks: [
          li("Refunded to the bKash account you paid from.", "bKash"),
          li("Refunded to your bKash account.", "Cash on delivery"),
          li("We process refunds within 7 working days after we receive and check the return. It can take a few more days to show in bKash.", "Timing"),
        ],
      },
      {
        id: "points-vouchers-and-offers",
        title: "Vouchers and offers",
        blocks: [
          li("For combo and free gift offers, we refund what you actually paid for the item you return."),
          li("If you return the whole order, we reactivate any voucher you used, if it hasn't expired."),
        ],
      },
      {
        id: "cancellations",
        title: "Cancellations",
        blocks: [p("You can cancel for free until it ships, from My orders or by phone. After it ships, it counts as a return.")],
      },
    ],
    stillQuestions: "Have your order number ready and call +880 1848-302978, or email hellomiqat@gmail.com. We'll sort it out together.",
  },

  terms: {
    slug: "terms",
    title: "Terms & conditions",
    intro:
      "The rules for using MIQAT and buying from us. We've kept them short and clear, so you know what to expect from us and what we expect from you.",
    updated: "1 December 2026",
    readTime: "8 min read",
    shortVersion: [
      { icon: "bag", text: "Your order is confirmed once we tell you by SMS or phone." },
      { icon: "money", text: "Prices are in taka. The price when you order is final." },
      { icon: "truck", text: "Delivery in 2 to 4 days anywhere in Bangladesh." },
      { icon: "shield", text: "Every order is checked by hand before it ships." },
    ],
    sections: [
      {
        id: "about-these-terms",
        title: "About these terms",
        blocks: [
          p("These terms apply when you use the MIQAT website or buy from us. MIQAT is based in Shyamnagar, Satkhira."),
          p("By using our store, you agree to these terms, our privacy policy and our returns and exchanges policy."),
        ],
      },
      {
        id: "your-account",
        title: "Your account",
        blocks: [
          li("You must be at least 18 to order, or have permission from a parent or guardian."),
          li("Keep your password private. You're responsible for what happens in your account."),
          li("Give accurate details, especially your phone number and delivery address."),
          li("We may close accounts used for fraud, abuse or repeated fake orders."),
        ],
      },
      {
        id: "products-and-prices",
        title: "Products and prices",
        blocks: [
          li("We show products as accurately as we can, but colours or textures may look slightly different on your screen."),
          li("All prices are in Bangladeshi taka (৳) and include applicable VAT unless stated otherwise."),
          li("If a product shows the wrong price by mistake, we'll contact you before shipping. You can buy it at the right price or cancel."),
          li("Stock is limited. Items in your cart aren't reserved until you order."),
        ],
      },
      {
        id: "orders",
        title: "Orders",
        blocks: [
          p("After you order, we send a confirmation by SMS or email. For cash on delivery, we may call to confirm before shipping."),
          p("We may refuse or cancel an order if an item is out of stock, details can't be verified or we suspect fraud. If you've already paid, we'll refund you in full."),
        ],
      },
      {
        id: "payment",
        title: "Payment",
        blocks: [
          p("We accept cash on delivery and bKash. bKash payments happen on bKash's secure page. For cash on delivery, please pay the courier the exact order amount."),
        ],
      },
      {
        id: "delivery",
        title: "Delivery",
        blocks: [
          li("৳120, usually 2 to 4 working days. We ship from Khulna.", "All of Bangladesh"),
          li("Delivery times are estimates and can be longer during Ramadan, Eid and public holidays."),
          li("Check your parcel when it arrives. If it's clearly damaged, you can refuse it or tell the courier."),
        ],
      },
      {
        id: "returns-and-refunds",
        title: "Returns and refunds",
        blocks: [p("The rules for returns, exchanges and refunds are in our returns and exchanges policy.")],
      },
      {
        id: "miqat-points-and-vouchers",
        title: "Vouchers and promo codes",
        blocks: [
          li("Unless stated otherwise, vouchers and promo codes can't be combined or exchanged for cash."),
        ],
      },
      {
        id: "reviews-and-content",
        title: "Reviews and content",
        blocks: [
          p("When you post a review, photo or video, you confirm it's your own and honest, and you allow us to show it in our store and on social media. We may remove offensive, misleading or off-topic content."),
        ],
      },
      {
        id: "intellectual-property",
        title: "Intellectual property",
        blocks: [
          p("The MIQAT name, logo, photos, designs and text on this site belong to MIQAT or our partners. Please don't copy or reuse them without written permission."),
        ],
      },
      {
        id: "limitation-of-liability",
        title: "Limitation of liability",
        blocks: [
          p("We aren't responsible for delays or losses caused by things outside our control, such as natural disasters, strikes or courier problems. Our total liability for any order is limited to what you paid for that order. These terms don't limit your rights as a consumer under Bangladeshi law."),
        ],
      },
      {
        id: "governing-law",
        title: "Governing law",
        blocks: [
          p("These terms are governed by the laws of Bangladesh. If there's a dispute, we'll first try to settle it with you directly. Otherwise it will be settled in the courts of Bangladesh."),
        ],
      },
      {
        id: "changes-to-these-terms",
        title: "Changes to these terms",
        blocks: [
          p("We may update these terms from time to time. The date at the top shows the latest version. Each order is covered by the terms in place when it was placed."),
        ],
      },
    ],
    stillQuestions: "If anything in these terms is unclear, email hellomiqat@gmail.com or call +880 1848-302978 before you order.",
  },
};
