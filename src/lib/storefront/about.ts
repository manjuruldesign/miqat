/**
 * Copy for the About pages (Our story, Journal, FAQs), taken from the Figma
 * file (MIQAT / About / Our story, Journal, Help / FAQs).
 *
 * Images: Figma's asset host is not reachable from the build environment, so
 * every photo slot renders a branded placeholder until a file is set here.
 * Drop the exported image into /public/about/ and set its path — nothing else
 * needs to change.
 */

export const ABOUT_IMAGES: Record<string, string | null> = {
  storyHero: null,
  storyWhyMiqat: null,
  storyWhyStarted: null,
  carryLeather: null,
  carrySteel: null,
  carryWatches: null,
  carryGifts: null,
  journalHero: null,
  faqHero: null,
  contactHero: null,
};

/* ------------------------------ Our story ------------------------------ */

export const STORY_VALUES = [
  { icon: "shield", title: "Genuine only", text: "We sell real brand watches and say plainly which brand made each one." },
  { icon: "heart", title: "A short list", text: "We'd rather stock a few watches we trust than a wall of ones we don't." },
  { icon: "star", title: "Honest photos", text: "What you see on the page is what arrives at your door." },
  { icon: "moon", title: "Made to wear", text: "Watches for every day, not just for a drawer." },
] as const;

export const STORY_CARRY = [
  { image: "carryLeather", title: "Leather strap", text: "Warm, classic, easy to dress up", href: "/category/watches?strap=leather" },
  { image: "carrySteel", title: "Steel strap", text: "Clean and sharp for every day", href: "/category/watches?strap=stainless" },
  { image: "carryWatches", title: "All watches", text: "The full collection", href: "/category/watches" },
  { image: "carryGifts", title: "Gift box", text: "Make any watch a gift", href: "/category/gift-box" },
] as const;

export const STORY_STEPS = [
  { icon: "book", title: "Chosen", text: "From genuine brands we know and trust." },
  { icon: "shield", title: "Checked by hand", text: "Every watch is started and checked before it's packed." },
  { icon: "box", title: "Packed with care", text: "In a safe pack, or in our gift box if you like." },
  { icon: "truck", title: "Delivered", text: "From Khulna to anywhere in Bangladesh in 2 to 4 days." },
] as const;

/* ------------------------------- Journal ------------------------------- */

export const JOURNAL_TOPICS = ["All", "Buying guide", "Care", "Style", "Gifting"] as const;
export type JournalTopic = (typeof JOURNAL_TOPICS)[number];

export type Article = {
  slug: string;
  topic: Exclude<JournalTopic, "All">;
  /** Extra topics the article is also filed under. */
  alsoIn?: Exclude<JournalTopic, "All">[];
  title: string;
  excerpt: string;
  minutes: number;
  /** ISO date, used for sorting. */
  date: string;
  image: string | null;
  tone: string;
  /** Full article; cards without a body aren't linked yet. */
  body?: ArticleBlock[];
  /** Standfirst under the title on the detail page (falls back to excerpt). */
  dek?: string;
  tags?: string[];
  /** Hand-picked "Keep reading" slugs; otherwise chosen automatically. */
  related?: string[];
};

export type ArticleBlock =
  | { type: "p"; text: string }
  | { type: "h"; id: string; text: string; toc: string }
  | { type: "quote"; text: string }
  | { type: "products"; title: string; slugs: string[] };

export const FEATURED_ARTICLE: Article = {
  slug: "choosing-your-first-good-watch",
  topic: "Buying guide",
  alsoIn: ["Style"],
  title: "How to choose your first good watch",
  excerpt:
    "Dial, case size, strap and movement. Four simple checks that help you pick a watch you'll still want to wear a year from now.",
  minutes: 5,
  date: "2026-12-16",
  image: null,
  tone: "#e9e4df",
  dek: "Four simple checks that help you pick a watch you'll still want to wear a year from now.",
  tags: ["Buying guide", "Style"],
  related: ["leather-or-steel-strap", "caring-for-your-watch", "giving-a-watch-as-a-gift"],
  body: [
    {
      type: "p",
      text: "A first good watch is a small decision that you live with every day. It's on your wrist at work, at Jumu'ah and at every family event. So it's worth a few minutes of thought before you buy.",
    },
    {
      type: "p",
      text: "You don't need to know watch jargon. These four checks cover most of what matters.",
    },
    { type: "h", id: "dial", toc: "Start with the dial", text: "1. Start with the dial" },
    {
      type: "p",
      text: "The dial is what you look at all day. A clean dial with clear hands is easy to read and goes with almost anything. Busy dials can look great in photos and feel loud on the wrist. If you're unsure, go simple.",
    },
    { type: "h", id: "size", toc: "Check the case size", text: "2. Check the case size" },
    {
      type: "p",
      text: "Case size is the width of the watch in millimetres. Most wrists suit something between 38mm and 42mm. If your wrist is slim, stay at the smaller end. A watch that is too big hangs off the wrist and catches on sleeves.",
    },
    { type: "quote", text: "“The best watch is the one you actually wear.”" },
    { type: "h", id: "strap", toc: "Pick the strap for your days", text: "3. Pick the strap for your days" },
    {
      type: "p",
      text: "Leather feels warm and dressy. Steel is tougher, handles heat and sweat better and looks sharp with a shirt or a panjabi alike. Think about where you'll wear it most, then choose.",
    },
    { type: "h", id: "movement", toc: "Know what moves the hands", text: "4. Know what moves the hands" },
    {
      type: "p",
      text: "Quartz watches run on a small battery. They keep accurate time and need little care. Automatic watches wind themselves as you move. Both are fine choices. What matters is that the listing tells you honestly which one you're buying.",
    },
    {
      type: "products",
      title: "Watches to start with",
      slugs: ["poedagar-p930-steel", "poedagar-908-leather-white", "poedagar-821-steel-black"],
    },
    {
      type: "p",
      text: "Keep it simple, buy genuine, and wear it every day. That's the whole secret.",
    },
  ],
};

export const ARTICLES: Article[] = [
  {
    slug: "leather-or-steel-strap",
    topic: "Style",
    title: "Leather or steel: which strap suits you?",
    excerpt: "How each strap looks, feels and lasts, and when to pick one over the other.",
    minutes: 4,
    date: "2026-12-12",
    image: null,
    tone: "#e8e1d8",
  },
  {
    slug: "caring-for-your-watch",
    topic: "Care",
    title: "Simple ways to keep your watch looking new",
    excerpt: "Cleaning, water, magnets and storage: the small habits that keep a watch going for years.",
    minutes: 4,
    date: "2026-12-08",
    image: null,
    tone: "#ebe3d6",
  },
  {
    slug: "giving-a-watch-as-a-gift",
    topic: "Gifting",
    title: "Giving a watch as a gift: a short guide",
    excerpt: "How to pick a style when you don't know their taste, and how to make the moment feel special.",
    minutes: 4,
    date: "2026-12-04",
    image: null,
    tone: "#ece2e2",
  },
  {
    slug: "quartz-or-automatic",
    topic: "Buying guide",
    title: "Quartz or automatic: what's the difference?",
    excerpt: "Two ways to keep time, explained in plain words, with what each one asks of you.",
    minutes: 5,
    date: "2026-11-30",
    image: null,
    tone: "#ebe1e3",
  },
  {
    slug: "spotting-a-fake-watch",
    topic: "Buying guide",
    title: "Five signs a watch listing might not be genuine",
    excerpt: "Prices that are too good, blurry photos and vague brand names. What to look for before you pay.",
    minutes: 5,
    date: "2026-11-26",
    image: null,
    tone: "#e6e1dc",
  },
];

export const ALL_ARTICLES: Article[] = [FEATURED_ARTICLE, ...ARTICLES];

export function getArticle(slug: string) {
  return ALL_ARTICLES.find((a) => a.slug === slug) ?? null;
}

/** Articles that have a full body and therefore a detail page. */
export function hasDetail(a: Article) {
  return Boolean(a.body?.length);
}

/** Related reads: same topic first, then newest, excluding the current one. */
export function getRelatedArticles(current: Article, count = 3) {
  if (current.related?.length) {
    return current.related.map(getArticle).filter((a): a is Article => a !== null).slice(0, count);
  }
  const others = ALL_ARTICLES.filter((a) => a.slug !== current.slug);
  const score = (a: Article) =>
    (a.topic === current.topic ? 2 : 0) + ((a.alsoIn ?? []).includes(current.topic) || (current.alsoIn ?? []).includes(a.topic) ? 1 : 0);
  return [...others].sort((x, y) => score(y) - score(x) || y.date.localeCompare(x.date)).slice(0, count);
}

export function formatArticleDate(iso: string) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/* --------------------------------- FAQs -------------------------------- */

export type FaqTopicId = "orders" | "delivery" | "payment" | "returns" | "products" | "points";

export type Faq = { q: string; a: string };

/**
 * Questions and the first answer in each group come from Figma. The remaining
 * answers are written from the published Terms, Returns and Privacy pages so
 * they stay consistent with policy — review before launch.
 */
export const FAQ_GROUPS: { id: FaqTopicId; title: string; icon: string; items: Faq[] }[] = [
  {
    id: "orders",
    title: "Orders",
    icon: "bag",
    items: [
      {
        q: "How do I order?",
        a: "Pick your watch and strap, add it to your cart and enter your delivery details at checkout. We may call to confirm your order before we ship.",
      },
      {
        q: "Can I change or cancel an order?",
        a: "You can cancel for free until it ships, from My orders or by calling us. To change a watch, strap or address, call or WhatsApp us as soon as you can.",
      },
      {
        q: "Do I need an account to order?",
        a: "Yes. An account lets you track orders, save addresses and keep a wishlist. It takes less than a minute to create.",
      },
    ],
  },
  {
    id: "delivery",
    title: "Delivery",
    icon: "truck",
    items: [
      {
        q: "How much is delivery?",
        a: "One flat fee of ৳120 anywhere in Bangladesh. We ship from Khulna.",
      },
      {
        q: "Is delivery ever free?",
        a: "Yes. Order 2 or more watches together and delivery is free. The discount is applied at checkout.",
      },
      {
        q: "How long does delivery take?",
        a: "Usually 2 to 4 working days anywhere in Bangladesh. It can take a little longer around Eid and public holidays.",
      },
      {
        q: "How do I track my order?",
        a: "The My orders page in your account shows the latest status of every order.",
      },
      {
        q: "Do you deliver outside Bangladesh?",
        a: "Not yet. For now we only deliver within Bangladesh.",
      },
    ],
  },
  {
    id: "payment",
    title: "Payment",
    icon: "wallet",
    items: [
      { q: "How can I pay?", a: "Cash on delivery. You pay the courier when your watch arrives." },
      {
        q: "Is cash on delivery available everywhere?",
        a: "Yes, all over Bangladesh. Please keep the exact order amount ready for the courier.",
      },
    ],
  },
  {
    id: "returns",
    title: "Returns",
    icon: "refresh",
    items: [
      {
        q: "Can I check my watch before I pay?",
        a: "Yes. Open the box in front of the rider. If it isn't right, hand it back and pay only the ৳120 delivery.",
      },
      {
        q: "What if my watch is faulty, wrong or damaged?",
        a: "Message us on WhatsApp within 7 days of delivery with a photo. We collect it and send a replacement at our cost.",
      },
      {
        q: "Do your watches have a warranty?",
        a: "Yes, 12 months from delivery for the movement and factory faults. Claim it on WhatsApp, no box needed.",
      },
      {
        q: "Can I return a watch if I change my mind?",
        a: "Not after you've accepted it. That's why you can check it at the door before you pay.",
      },
      {
        q: "Where can I read the full policy?",
        a: "See our Returns and exchanges page for the full details.",
      },
    ],
  },
  {
    id: "products",
    title: "Watches",
    icon: "box",
    items: [
      {
        q: "Are your watches genuine?",
        a: "Yes. We only sell genuine brand watches, and each listing names the brand that made it.",
      },
      {
        q: "Is every watch checked?",
        a: "Yes. Every watch is started and checked by hand before it's packed.",
      },
      {
        q: "Which strap should I choose?",
        a: "Leather feels warm and dressy. Steel is tougher and easy to wear every day. If you're unsure, WhatsApp us and we'll help you choose.",
      },
      {
        q: "Do you gift wrap?",
        a: "Yes. Add our gift box to any watch from the cart.",
      },
    ],
  },
  {
    id: "points",
    title: "Account",
    icon: "award",
    items: [
      {
        q: "What if I forget my password?",
        a: "Tap “Forgot password?” on the login page and enter your email. We'll send you a code to set a new password.",
      },
    ],
  },
];
