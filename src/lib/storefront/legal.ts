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
  { icon: "bag" as const, title: "Request it", text: "From My orders, or call or WhatsApp us within 7 days of delivery." },
  { icon: "box" as const, title: "Pack it", text: "Use the original packaging, with tags, box and any free gifts." },
  { icon: "truck" as const, title: "We pick it up", text: "Our courier collects it from your address within 3 working days." },
  { icon: "wallet" as const, title: "Refund or exchange", text: "We check it and process your refund or exchange within 7 working days." },
];

export const RETURNABLE_ITEMS: { item: string; status: "yes" | "partial" | "no"; label: string; condition: string }[] = [
  { item: "Books & journals", status: "yes", label: "Yes", condition: "Unread, with no marks or folded pages" },
  { item: "Modest wear & panjabi", status: "yes", label: "Yes", condition: "Unworn, unwashed, with tags attached" },
  { item: "Watches", status: "yes", label: "Yes", condition: "Unworn, with protective film and box" },
  { item: "Prayer mats & tasbih", status: "yes", label: "Yes", condition: "Unused, in original packaging" },
  { item: "Attar & fragrance", status: "partial", label: "Sealed only", condition: "Seal and box unopened" },
  { item: "Gift boxes", status: "partial", label: "Unopened only", condition: "All items inside unused" },
  { item: "Honey, dates & food", status: "no", label: "No", condition: "Unless damaged, expired or wrong item" },
  { item: "Personalised items", status: "no", label: "No", condition: "Unless faulty" },
];

export const LEGAL_DOCS: Record<LegalSlug, LegalDoc> = {
  "privacy-policy": {
    slug: "privacy-policy",
    title: "Privacy policy",
    intro:
      "What we collect when you shop with MIQAT, why we need it, and how we keep it safe. Written in plain language, so you know exactly where you stand.",
    updated: "1 December 2026",
    readTime: "6 min read",
    shortVersion: [
      { icon: "lock", text: "We never sell your personal information." },
      { icon: "card", text: "Card payments go through SSLCommerz. We never store your card number." },
      { icon: "truck", text: "Couriers only get what they need to deliver your order." },
      { icon: "sms", text: "You can stop offers by email or SMS at any time." },
    ],
    sections: [
      {
        id: "who-we-are",
        title: "Who we are",
        blocks: [
          p("MIQAT is an Islamic lifestyle store based in Shyamnagar, Satkhira, Bangladesh. We sell books, modest wear, watches, attar, honey, dates and gifts online."),
          p("This policy explains how we handle your personal information when you visit our website, create an account or place an order."),
        ],
      },
      {
        id: "information-we-collect",
        title: "Information we collect",
        blocks: [
          li("your name, email, phone number and password.", "Account details"),
          li("delivery address, district, area, delivery notes and the items you buy.", "Order and delivery details"),
          li("your payment method and transaction ID. Card details are entered on SSLCommerz’s secure page, so we never see your full card number.", "Payment information"),
          li("reviews, photos you upload and messages you send our team.", "Reviews and messages"),
          li("browser type, pages you visit and items you view or add to your bag, collected through cookies.", "Device and usage data"),
        ],
      },
      {
        id: "how-we-use-it",
        title: "How we use it",
        blocks: [
          li("To process, confirm and deliver your orders, including a confirmation call for cash on delivery."),
          li("To run your account, order history, wishlist and MIQAT points."),
          li("To handle returns, refunds and customer support."),
          li("To send order updates by SMS, email or WhatsApp."),
          li("To send offers and new arrivals, only if you’ve agreed to receive them."),
          li("To prevent fraud and keep the store secure."),
          li("To understand what’s working so we can improve our products and site."),
        ],
      },
      {
        id: "who-we-share-it-with",
        title: "Who we share it with",
        blocks: [
          p("We don’t sell or rent your personal information. We only share what’s needed with:"),
          li("your name, phone number and address, to deliver your order.", "Courier partners"),
          li("SSLCommerz, bKash and Nagad, to process your payment.", "Payment providers"),
          li("hosting, email, SMS and analytics tools that help us run the store. They may only use your data to provide their service to us.", "Service providers"),
          li("when the law requires it.", "Authorities"),
        ],
      },
      {
        id: "cookies",
        title: "Cookies",
        blocks: [
          p("We use essential cookies to keep you signed in and remember your bag, and analytics cookies to see how the site is used. You can block cookies in your browser settings, but some features, such as checkout, may not work properly."),
        ],
      },
      {
        id: "how-long-we-keep-it",
        title: "How long we keep it",
        blocks: [
          p("We keep your account details while your account is active. Order records are kept as long as we need them for accounting, tax and legal reasons. If you delete your account, we delete or anonymise your personal information unless the law requires us to keep it."),
        ],
      },
      {
        id: "how-we-protect-it",
        title: "How we protect it",
        blocks: [
          p("Our site uses HTTPS encryption, only staff who need customer data can access it, and payments are handled by secure payment partners. No online service is completely risk-free, so please keep your password private."),
        ],
      },
      {
        id: "your-choices-and-rights",
        title: "Your choices and rights",
        blocks: [
          li("See and update your details anytime in My account."),
          li("Ask for a copy of the personal information we hold about you."),
          li("Ask us to correct or delete your information."),
          li("Unsubscribe from offers using the link in any email, or by replying STOP to our SMS."),
          p("To make a request, email hellomiqat@gmail.com. We’ll reply within 7 working days."),
        ],
      },
      {
        id: "children",
        title: "Children",
        blocks: [
          p("MIQAT isn’t meant for children under 13, and we don’t knowingly collect their information. If you think a child has shared personal information with us, contact us and we’ll delete it."),
        ],
      },
      {
        id: "changes-to-this-policy",
        title: "Changes to this policy",
        blocks: [p("If we make important changes, we’ll update the date at the top of this page and let account holders know by email.")],
      },
    ],
    stillQuestions: "Email hellomiqat@gmail.com or call +880 1848-302978. We reply to privacy requests within 7 working days.",
  },

  "returns-exchanges": {
    slug: "returns-exchanges",
    title: "Returns & exchanges",
    intro: "We check every order by hand before it ships. If something still isn’t right, here’s how we make it right.",
    updated: "1 December 2026",
    readTime: "5 min read",
    shortVersion: [
      { icon: "clock", text: "You have 7 days from delivery to request a return or exchange." },
      { icon: "shield", text: "Damaged or wrong item? We cover the return pickup." },
      { icon: "wallet", text: "Refunds are processed within 7 working days of receiving your return." },
      { icon: "box", text: "Opened attar, food and personalised items can’t be returned unless faulty." },
    ],
    extras: true,
    sections: [
      {
        id: "our-promise",
        title: "Our promise",
        blocks: [
          p("If your order isn’t right, we’ll fix it. This policy explains how returns, exchanges and refunds work. It doesn’t affect your rights under the Consumer Rights Protection Act, 2009."),
        ],
      },
      {
        id: "return-window",
        title: "Return window",
        blocks: [
          p("You can request a return or exchange within 7 days of delivery. If an item is damaged, faulty or wrong, please tell us within 48 hours of delivery so we can fix it quickly."),
        ],
      },
      {
        id: "damaged-faulty-or-wrong-items",
        title: "Damaged, faulty or wrong items",
        blocks: [
          li("send your order number with photos of the item and packaging. An unboxing video helps us resolve it faster.", "Tell us within 48 hours"),
          li("we collect the item at no cost to you.", "Free pickup"),
          li("a replacement, or a full refund including the delivery charge.", "Your choice"),
        ],
      },
      {
        id: "change-of-mind",
        title: "Change of mind",
        blocks: [
          p("You can return eligible items in their original condition within 7 days. The original delivery charge isn’t refunded, and a pickup fee of ৳70 inside Dhaka or ৳130 outside Dhaka is deducted from your refund."),
        ],
      },
      {
        id: "exchanges",
        title: "Exchanges",
        blocks: [
          p("You can exchange modest wear and watches for a different size or colour, subject to stock. Your first exchange on an order is free. If the new item costs more, you pay the difference. If it costs less, we refund the difference."),
        ],
      },
      {
        id: "refunds",
        title: "Refunds",
        blocks: [
          li("refunded to the same account you paid from.", "Card, bKash and Nagad"),
          li("refunded to your bKash or Nagad account, or by bank transfer.", "Cash on delivery"),
          li("we process refunds within 7 working days after we receive and check your return. Your bank or wallet may take a few more days to show it.", "Timing"),
        ],
      },
      {
        id: "points-vouchers-and-offers",
        title: "Points, vouchers and offers",
        blocks: [
          li("MIQAT points used on a returned order go back to your account."),
          li("Points earned on a returned item are removed from your balance."),
          li("For bundles and free-gift offers, we refund the price you actually paid for the items you return."),
          li("A voucher used on a fully returned order is restored if it hasn’t expired."),
        ],
      },
      {
        id: "cancellations",
        title: "Cancellations",
        blocks: [p("You can cancel an order for free before it ships, from My orders or by calling us. Once it has shipped, it’s treated as a return.")],
      },
    ],
    stillQuestions: "Have your order number ready and call +880 1848-302978, or email hellomiqat@gmail.com. We’ll sort it out with you.",
  },

  terms: {
    slug: "terms",
    title: "Terms & conditions",
    intro:
      "The rules for using MIQAT and buying from us. We’ve kept them short and clear, so you know what to expect from us and what we expect from you.",
    updated: "1 December 2026",
    readTime: "8 min read",
    shortVersion: [
      { icon: "bag", text: "Your order is confirmed once we send you an SMS or call." },
      { icon: "money", text: "Prices are in Taka. The price you pay is locked when you place your order." },
      { icon: "truck", text: "Delivery takes 2–3 days inside Dhaka and 3–5 days outside." },
      { icon: "award", text: "MIQAT points have no cash value and expire 12 months after you earn them." },
    ],
    sections: [
      {
        id: "about-these-terms",
        title: "About these terms",
        blocks: [
          p("These terms apply whenever you use the MIQAT website or buy from us. MIQAT is based in Shyamnagar, Satkhira, Bangladesh."),
          p("By using our store, you agree to these terms, along with our Privacy policy and Returns & exchanges policy."),
        ],
      },
      {
        id: "your-account",
        title: "Your account",
        blocks: [
          li("You need to be at least 18, or have a parent or guardian’s permission, to place an order."),
          li("Keep your password private. You’re responsible for activity on your account."),
          li("Give accurate details, especially your phone number and delivery address."),
          li("We may suspend accounts used for fraud, abuse or repeated fake orders."),
        ],
      },
      {
        id: "products-and-prices",
        title: "Products and prices",
        blocks: [
          li("We show products as accurately as we can, but colours and textures may look slightly different on your screen."),
          li("All prices are in Bangladeshi Taka (৳) and include applicable VAT unless stated otherwise."),
          li("If a product is listed at the wrong price by mistake, we’ll contact you before shipping. You can pay the correct price or cancel."),
          li("Stock is limited. Items in your bag aren’t reserved until you place your order."),
        ],
      },
      {
        id: "orders",
        title: "Orders",
        blocks: [
          p("After you place an order, we send a confirmation by SMS or email. For cash on delivery, we may call you to confirm before we ship."),
          p("We may decline or cancel an order if an item is out of stock, your details can’t be verified, or we suspect fraud. If you’ve already paid, we’ll refund you in full."),
        ],
      },
      {
        id: "payment",
        title: "Payment",
        blocks: [
          p("We accept cash on delivery, bKash, Nagad and cards (Visa, Mastercard and Amex). Card payments are processed securely through SSLCommerz. For cash on delivery, please pay the courier the exact amount on your order."),
        ],
      },
      {
        id: "delivery",
        title: "Delivery",
        blocks: [
          li("৳70, usually 2–3 working days.", "Inside Dhaka"),
          li("৳130, usually 3–5 working days.", "Outside Dhaka"),
          li("Delivery times are estimates and may be longer during Ramadan, Eid and public holidays."),
          li("Please check your parcel on arrival. If it’s visibly damaged, you can refuse it or report it to the courier."),
        ],
      },
      {
        id: "returns-and-refunds",
        title: "Returns and refunds",
        blocks: [p("Returns, exchanges and refunds are covered by our Returns & exchanges policy.")],
      },
      {
        id: "miqat-points-and-vouchers",
        title: "MIQAT points and vouchers",
        blocks: [
          li("You earn 1 point for every ৳100 spent on delivered orders."),
          li("1 point is worth ৳1. You can use points to pay for up to 20% of an order, or redeem them for vouchers."),
          li("Points expire 12 months after you earn them and have no cash value."),
          li("Vouchers and promo codes can’t be combined unless stated, and can’t be exchanged for cash."),
          li("We may change or end the programme with 30 days’ notice. Points you’ve already earned stay valid until they expire."),
        ],
      },
      {
        id: "reviews-and-content",
        title: "Reviews and content",
        blocks: [
          p("When you post a review, photo or video, you confirm that it’s your own and honest. You allow MIQAT to show it on our store and social channels. We may remove content that is offensive, misleading or unrelated."),
        ],
      },
      {
        id: "intellectual-property",
        title: "Intellectual property",
        blocks: [
          p("The MIQAT name, logo, photos, designs and text on this site belong to MIQAT or our partners. Please don’t copy or reuse them without our written permission."),
        ],
      },
      {
        id: "limitation-of-liability",
        title: "Limitation of liability",
        blocks: [
          p("We aren’t responsible for delays or losses caused by events outside our control, such as natural disasters, strikes or courier disruptions. Our total liability for any order is limited to the amount you paid for it. Nothing in these terms limits your rights as a consumer under Bangladeshi law."),
        ],
      },
      {
        id: "governing-law",
        title: "Governing law",
        blocks: [
          p("These terms are governed by the laws of Bangladesh. If a dispute comes up, we’ll first try to resolve it with you directly. If we can’t, it will be handled by the courts of Bangladesh."),
        ],
      },
      {
        id: "changes-to-these-terms",
        title: "Changes to these terms",
        blocks: [
          p("We may update these terms from time to time. The date at the top shows the latest version. Each order is governed by the terms in place when you placed it."),
        ],
      },
    ],
    stillQuestions: "If anything in these terms is unclear, email hellomiqat@gmail.com or call +880 1848-302978 before you order.",
  },
};
