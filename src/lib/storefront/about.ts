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
  storyWhyMiqat: null, // wooden tasbih
  storyWhyStarted: null, // stacked books
  carryBooks: null,
  carryWear: null,
  carryWatches: null,
  carryAttar: null,
  carryHoney: null,
  carryGifts: null,
  journalHero: null,
  faqHero: null,
  contactHero: null,
};

/* ------------------------------ Our story ------------------------------ */

export const STORY_VALUES = [
  { icon: "heart", title: "Chosen with care", text: "We’d rather stock fewer products we trust than a long list we don’t." },
  { icon: "shield", title: "Honest about sourcing", text: "We tell you where products come from and what’s in them." },
  { icon: "star", title: "Halal and pure", text: "Alcohol-free attar, raw honey and ingredients we’re happy to put our name on." },
  { icon: "moon", title: "Made for everyday faith", text: "Products for ordinary days, not just Ramadan and Eid." },
] as const;

export const STORY_CARRY = [
  { image: "carryBooks", title: "Books & journals", text: "Reading, journaling", href: "/category/islamic-books" },
  { image: "carryWear", title: "Modest wear", text: "Panjabi, everyday wear", href: "/category/panjabi-clothing" },
  { image: "carryWatches", title: "Watches", text: "Minimal, everyday", href: "/category/watches" },
  { image: "carryAttar", title: "Attar & fragrance", text: "Alcohol-free oils", href: "/category/attar-fragrances" },
  { image: "carryHoney", title: "Honey & dates", text: "Sundarbans, Medjool", href: "/category/foods" },
  { image: "carryGifts", title: "Gifts", text: "Boxes and bundles", href: "/category/islamic-gifts" },
] as const;

export const STORY_STEPS = [
  { icon: "book", title: "Sourced", text: "From publishers, makers and producers we know." },
  { icon: "shield", title: "Checked by hand", text: "Every item, before it’s packed." },
  { icon: "box", title: "Packed with care", text: "In protective packaging, with gift boxes on request." },
  { icon: "truck", title: "Delivered", text: "2–3 days inside Dhaka, 3–5 days across Bangladesh." },
] as const;

/* ------------------------------- Journal ------------------------------- */

export const JOURNAL_TOPICS = ["All", "Reading", "Ramadan", "Fragrance", "Food", "Gifting", "Everyday sunnah"] as const;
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
  slug: "ramadan-reading-habit",
  topic: "Reading",
  alsoIn: ["Ramadan"],
  title: "How to build a Ramadan reading habit that lasts past Eid",
  excerpt:
    "Most of us start Ramadan with a reading plan and drop it by the second week. Here’s a simpler approach: smaller goals, the right books, and a routine that fits around suhoor and taraweeh.",
  minutes: 7,
  date: "2026-11-24",
  image: null,
  tone: "#e9e4df",
  dek: "Most of us start Ramadan with a reading plan and drop it by the second week. Here’s a simpler approach that fits around suhoor and taraweeh.",
  tags: ["Ramadan", "Reading", "Habits"],
  related: ["islamic-books-for-beginners", "sunnah-foods-for-suhoor", "beginners-guide-to-attar"],
  body: [
    {
      type: "p",
      text: "Every Ramadan starts with good intentions. We plan to finish a book, read more Qur’an, maybe start a journal. By the second week, the late nights and long days catch up with us, and the plan quietly slips.",
    },
    {
      type: "p",
      text: "The problem usually isn’t motivation. It’s that the plan was built for a perfect month, not a real one. Here are five small changes that make reading stick, during Ramadan and after it.",
    },
    { type: "h", id: "start-smaller", toc: "Start smaller than you think", text: "1. Start smaller than you think" },
    {
      type: "p",
      text: "Instead of a chapter a day, aim for ten pages. Ten pages takes about fifteen minutes, which fits even on the busiest days. On good days you’ll read more. On hard days, you’ll still keep the habit alive.",
    },
    { type: "h", id: "one-book", toc: "Choose one book, not five", text: "2. Choose one book, not five" },
    {
      type: "p",
      text: "A pile of unread books feels like a to-do list. Pick one book for the month and keep it somewhere you’ll see it, like beside your prayer mat or on the iftar table. When you finish it, choose the next one.",
    },
    {
      type: "h",
      id: "attach-reading",
      toc: "Attach reading to something you already do",
      text: "3. Attach reading to something you already do",
    },
    {
      type: "p",
      text: "Habits stick when they follow an existing routine. Read for ten minutes after suhoor, before you sleep again. Or read while waiting for iftar, when the house is quiet and the dates are already on the table.",
    },
    { type: "quote", text: "“Small, steady habits beat big plans that don’t survive the second week.”" },
    { type: "h", id: "read-with-someone", toc: "Read with someone", text: "4. Read with someone" },
    {
      type: "p",
      text: "Share a book with a sibling, a friend or your spouse, and talk about one idea from it each evening. Reading together turns a private goal into a shared one, and you’re far less likely to skip a day when someone is waiting to talk about it.",
    },
    { type: "h", id: "after-eid", toc: "Plan for the week after Eid", text: "5. Plan for the week after Eid" },
    {
      type: "p",
      text: "The week after Eid is when most habits disappear. Before Ramadan ends, decide what you’ll read next and when. Even three days a week keeps the momentum going into Shawwal.",
    },
    {
      type: "products",
      title: "Books to start with",
      slugs: ["classic-reading-set-3-books", "the-seekers-journal", "wooden-tasbih-33-beads"],
    },
    {
      type: "p",
      text: "You don’t need a perfect plan. You need a small one you can keep. Start with ten pages tonight.",
    },
  ],
};

export const ARTICLES: Article[] = [
  {
    slug: "beginners-guide-to-attar",
    topic: "Fragrance",
    title: "A beginner’s guide to attar: oud, musk and rose explained",
    excerpt: "What each note smells like, how long it lasts, and how to choose your first attar.",
    minutes: 6,
    date: "2026-11-20",
    image: null,
    tone: "#e8e1d8",
  },
  {
    slug: "sunnah-foods-for-suhoor",
    topic: "Food",
    alsoIn: ["Ramadan"],
    title: "Dates, honey and milk: sunnah foods for a better suhoor",
    excerpt: "Simple, filling foods from the sunnah and how to fit them into a busy morning.",
    minutes: 5,
    date: "2026-11-17",
    image: null,
    tone: "#ebe3d6",
  },
  {
    slug: "gifts-for-a-new-muslim",
    topic: "Gifting",
    title: "Thoughtful gifts for a new Muslim in your family",
    excerpt: "Gentle, useful gifts that welcome someone without overwhelming them.",
    minutes: 4,
    date: "2026-11-12",
    image: null,
    tone: "#ece2e2",
  },
  {
    slug: "choosing-a-prayer-mat",
    topic: "Everyday sunnah",
    title: "Choosing a prayer mat: thickness, size and travel options",
    excerpt: "What to look for if you pray at home, at work or on the move.",
    minutes: 4,
    date: "2026-11-08",
    image: null,
    tone: "#ebe1e3",
  },
  {
    slug: "islamic-books-for-beginners",
    topic: "Reading",
    title: "10 Islamic books for readers who are just starting out",
    excerpt: "Short, clear and well-translated books to begin with, in Bangla and English.",
    minutes: 8,
    date: "2026-11-03",
    image: null,
    tone: "#e6e1dc",
  },
  {
    slug: "real-sundarbans-honey",
    topic: "Food",
    title: "How to tell real Sundarbans honey from the rest",
    excerpt: "Colour, texture and taste: what pure honey looks like, and the myths to ignore.",
    minutes: 6,
    date: "2026-10-29",
    image: null,
    tone: "#f0e6d2",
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
        q: "How do I place an order?",
        a: "Add items to your bag, go to checkout, enter your delivery details and choose a payment method. You’ll get an SMS confirmation. For cash on delivery, we may call to confirm before shipping.",
      },
      {
        q: "Can I change or cancel my order?",
        a: "You can cancel for free before your order ships, from My orders or by calling us. Once it has shipped, it’s treated as a return. To change an item or address, call or WhatsApp us as soon as possible.",
      },
      {
        q: "Do I need an account to order?",
        a: "An account lets you track your orders, save addresses, keep a wishlist and earn MIQAT points on every purchase. It only takes a minute to create.",
      },
    ],
  },
  {
    id: "delivery",
    title: "Delivery",
    icon: "truck",
    items: [
      {
        q: "How much does delivery cost?",
        a: "৳70 inside Dhaka and ৳130 outside Dhaka. Orders of ৳6,000 or more get free delivery inside Dhaka.",
      },
      {
        q: "How long does delivery take?",
        a: "Usually 2–3 working days inside Dhaka and 3–5 working days outside Dhaka. Delivery can take longer during Ramadan, Eid and public holidays.",
      },
      {
        q: "How can I track my order?",
        a: "Go to My orders in your account to see the latest status of every order. We also send updates by SMS as your order moves.",
      },
      {
        q: "Do you deliver outside Bangladesh?",
        a: "Not yet. We currently deliver across Bangladesh only.",
      },
    ],
  },
  {
    id: "payment",
    title: "Payment",
    icon: "wallet",
    items: [
      { q: "Which payment methods do you accept?", a: "Cash on delivery, bKash, Nagad and cards (Visa, Mastercard and Amex)." },
      {
        q: "Is it safe to pay by card?",
        a: "Yes. Card payments are processed through SSLCommerz’s secure page, so we never see or store your full card number.",
      },
      {
        q: "Is cash on delivery available everywhere?",
        a: "Cash on delivery is available for deliveries across Bangladesh. Please pay the courier the exact amount on your order. We may call to confirm before shipping.",
      },
    ],
  },
  {
    id: "returns",
    title: "Returns",
    icon: "refresh",
    items: [
      {
        q: "What is your return policy?",
        a: "You can request a return or exchange within 7 days of delivery. Some items, such as opened attar and food, can’t be returned unless faulty.",
      },
      {
        q: "My item arrived damaged. What should I do?",
        a: "Tell us within 48 hours of delivery with a photo of the item and packaging. We’ll arrange a free pickup and send a replacement or a full refund, including the delivery charge.",
      },
      {
        q: "When will I get my refund?",
        a: "We process refunds within 7 working days of receiving and checking your return. Your bank or mobile wallet may take a few more days to show it.",
      },
    ],
  },
  {
    id: "products",
    title: "Products",
    icon: "box",
    items: [
      { q: "Are your attars alcohol-free?", a: "Yes. All our attars are oil-based and alcohol-free." },
      {
        q: "Is your honey pure?",
        a: "Yes. Our honey is raw and sourced from producers we know, and every jar is checked before it’s packed.",
      },
      {
        q: "Do you offer gift wrapping?",
        a: "Yes. Gift boxes are available on request — just call or WhatsApp us after ordering. You can also pick one of our ready-to-give gift bundles.",
      },
      {
        q: "Are your books in Bangla or English?",
        a: "Both. Each book’s page says which language it’s in.",
      },
    ],
  },
  {
    id: "points",
    title: "Points & account",
    icon: "award",
    items: [
      {
        q: "How do MIQAT points work?",
        a: "You earn 1 point for every ৳100 spent. 1 point is worth ৳1, and you can use points for up to 20% of an order or redeem them for vouchers.",
      },
      {
        q: "Do points expire?",
        a: "Yes. Points expire 12 months after you earn them and have no cash value. You can see your balance and history under MIQAT points.",
      },
      {
        q: "How do I reset my password?",
        a: "On the sign-in page, choose “Forgot password” and enter your email. We’ll send you a link to set a new one.",
      },
    ],
  },
];
