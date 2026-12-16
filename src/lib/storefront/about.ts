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
  { icon: "heart", title: "Chosen with care", text: "We'd rather stock fewer products we trust than many we don't." },
  { icon: "shield", title: "Honest about sources", text: "We tell you openly where a product comes from and what's in it." },
  { icon: "star", title: "Halal and pure", text: "Alcohol-free attar and products we're proud to put our name on." },
  { icon: "moon", title: "For every day", text: "Not just for Ramadan and Eid, but for everyday use." },
] as const;

export const STORY_CARRY = [
  { image: "carryWear", title: "Panjabi", text: "For Jumu'ah, Eid and every day", href: "/category/panjabi" },
  { image: "carryWatches", title: "Watches", text: "Simple, for every day", href: "/category/watches" },
  { image: "carryAttar", title: "Attar", text: "Alcohol-free oils", href: "/category/attar" },
  { image: "carryGifts", title: "Gift box", text: "Sets and combos", href: "/category/gift-box" },
] as const;

export const STORY_STEPS = [
  { icon: "book", title: "Sourced", text: "From makers and suppliers we know." },
  { icon: "shield", title: "Checked by hand", text: "Every product, before it's packed." },
  { icon: "box", title: "Packed with care", text: "In a safe pack, or a gift box if you like." },
  { icon: "truck", title: "Delivered", text: "From Khulna to anywhere in the country in 2 to 4 days." },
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
        q: "How do I order?",
        a: "Add products to your cart, enter your delivery details at checkout and choose how to pay. You'll get a confirmation by SMS. For cash on delivery, we may call to confirm before we ship.",
      },
      {
        q: "Can I change or cancel an order?",
        a: "You can cancel for free until it ships, from My orders or by calling us. After it ships, it counts as a return. To change a product or address, call or WhatsApp us as soon as you can.",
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
        q: "How long does delivery take?",
        a: "Usually 2 to 4 working days anywhere in Bangladesh. It can take a little longer during Ramadan, Eid and public holidays.",
      },
      {
        q: "How do I track my order?",
        a: "The My orders page in your account shows the latest status of every order. We also send SMS updates as it moves along.",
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
      { q: "How can I pay?", a: "Two ways: cash on delivery and bKash." },
      {
        q: "Is paying with bKash safe?",
        a: "Yes. You pay on bKash's own secure page. We never see or ask for your PIN or OTP.",
      },
      {
        q: "Is cash on delivery available everywhere?",
        a: "Yes, cash on delivery is available all over Bangladesh. Please pay the courier the exact order amount. We may call to confirm before we ship.",
      },
    ],
  },
  {
    id: "returns",
    title: "Returns",
    icon: "refresh",
    items: [
      {
        q: "What is the return policy?",
        a: "You can ask for a return or exchange within 7 days of delivery. Panjabis must be unworn with tags on. Opened attar can't be returned unless it's faulty.",
      },
      {
        q: "What if my panjabi doesn't fit?",
        a: "Tell us within 7 days. If it's in stock, we'll exchange it for another size. It must be unworn with tags on.",
      },
      {
        q: "What if my product arrives damaged?",
        a: "Tell us within 48 hours of delivery with photos of the product and packaging. We'll pick it up for free and replace it, or refund the full amount including delivery.",
      },
      {
        q: "When will I get my refund?",
        a: "We process refunds within 7 working days after we receive and check the return. It can take a few more days to show in bKash.",
      },
    ],
  },
  {
    id: "products",
    title: "Products",
    icon: "box",
    items: [
      { q: "Is your attar alcohol-free?", a: "Yes. All our attar is oil-based and alcohol-free." },
      {
        q: "How do I find my panjabi size?",
        a: "Every panjabi page lists its size measurements. If you're not sure, WhatsApp us your height and chest size and we'll suggest a size.",
      },
      {
        q: "Do watches come with a warranty?",
        a: "Every watch is started and checked before it ships. If there's a problem when it arrives, tell us within 7 days and we'll replace it.",
      },
      {
        q: "Do you gift wrap?",
        a: "Yes. Add our signature gift box from the cart, or pick a ready gift box combo. For wedding gifts you can add a nikahnama too.",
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
