/** Content for the five "Partner with us" pages (Figma 4437:31893). */

export type PartnerKind = "affiliate" | "partnership" | "wholesale" | "press" | "supplier";

export type IconKey =
  | "money" | "clock" | "wallet" | "heart" | "gift" | "tag" | "user" | "message" | "book" | "people" | "star"
  | "refresh" | "box" | "truck" | "shop" | "card" | "bag" | "location" | "shield" | "medal" | "teacher"
  | "global" | "edit" | "doc" | "image" | "building" | "calendar" | "verify" | "tick";

export type Card = { icon: IconKey; title: string; text?: string };
export type Step = { icon: IconKey; title: string; text: string };
export type Faq = { q: string; a: string };

type FieldBase = { name: string; label: string; optional?: boolean; full?: boolean };
export type Field =
  | (FieldBase & { type: "text" | "email" | "url" | "date"; placeholder?: string; autoComplete?: string })
  | (FieldBase & { type: "phone" })
  | (FieldBase & { type: "textarea"; placeholder: string })
  | (FieldBase & { type: "select"; options: string[]; placeholder?: string; defaultValue?: string })
  | (FieldBase & { type: "chips"; options: string[]; multiple?: boolean })
  | (FieldBase & { type: "file"; hint: string })
  | (FieldBase & { type: "checkbox"; text: string; href?: string });

export type PartnerPage = {
  kind: PartnerKind;
  slug: string;
  nav: string;
  metaTitle: string;
  title: string;
  description: string;
  primary: string;
  secondary: { label: string; anchor: string };
  highlights: Card[];
  cards?: { id: string; eyebrow: string; title: string; items: Card[]; chipsLabel?: string; chips?: string[] };
  pricing?: { eyebrow: string; title: string; text: string; rows: { value: string; discount: string; terms: string }[] };
  mediaKit?: {
    eyebrow: string;
    title: string;
    text: string;
    items: { icon: IconKey; title: string; meta: string; href?: string }[];
    topics: string[];
  };
  steps?: { title: string; items: Step[] };
  side: { title: string; text: string };
  faqs: Faq[];
  form: {
    title: string;
    subtitle: string;
    fields: Field[];
    note: string;
    submit: string;
    nameField: string;
    orgField?: string;
  };
};

const phone = (name = "phone"): Field => ({ name, label: "Phone number", type: "phone" });
const contact: Field = { name: "full_name", label: "Contact person", type: "text", placeholder: "Full name", autoComplete: "name" };

export const BD_DISTRICTS = [
  "Bagerhat", "Bandarban", "Barguna", "Barishal", "Bhola", "Bogura", "Brahmanbaria", "Chandpur", "Chapai Nawabganj",
  "Chattogram", "Chuadanga", "Cox's Bazar", "Cumilla", "Dhaka", "Dinajpur", "Faridpur", "Feni", "Gaibandha", "Gazipur",
  "Gopalganj", "Habiganj", "Jamalpur", "Jashore", "Jhalokati", "Jhenaidah", "Joypurhat", "Khagrachhari", "Khulna",
  "Kishoreganj", "Kurigram", "Kushtia", "Lakshmipur", "Lalmonirhat", "Madaripur", "Magura", "Manikganj", "Meherpur",
  "Moulvibazar", "Munshiganj", "Mymensingh", "Naogaon", "Narail", "Narayanganj", "Narsingdi", "Natore", "Netrokona",
  "Nilphamari", "Noakhali", "Pabna", "Panchagarh", "Patuakhali", "Pirojpur", "Rajbari", "Rajshahi", "Rangamati",
  "Rangpur", "Satkhira", "Shariatpur", "Sherpur", "Sirajganj", "Sunamganj", "Sylhet", "Tangail", "Thakurgaon",
];

export const PARTNER_PAGES: PartnerPage[] = [
  {
    kind: "affiliate",
    slug: "affiliate-program",
    nav: "Affiliate program",
    metaTitle: "Affiliate program",
    title: "Earn by sharing what you love",
    description: "Recommend MIQAT to your followers and earn commission on every order placed through your link.",
    primary: "Apply to join",
    secondary: { label: "How it works", anchor: "how-it-works" },
    highlights: [
      { icon: "money", title: "8% commission on every delivered order" },
      { icon: "clock", title: "30-day tracking on your link" },
      { icon: "wallet", title: "Monthly payouts by bKash or bank" },
      { icon: "heart", title: "Free to join, no minimum following" },
    ],
    cards: {
      id: "who-its-for",
      eyebrow: "Who it’s for",
      title: "Made for people who recommend with care",
      items: [
        { icon: "book", title: "Content creators", text: "Share reading lists, attar reviews and gift ideas with your audience." },
        { icon: "people", title: "Teachers and study circles", text: "Recommend books and essentials to your students and halaqa." },
        { icon: "message", title: "Bloggers and reviewers", text: "Write honest reviews and link to the products you mention." },
        { icon: "star", title: "Community pages", text: "Help your group find trusted Islamic products in one place." },
      ],
    },
    steps: {
      title: "Start earning in four steps",
      items: [
        { icon: "user", title: "Apply", text: "It takes about two minutes." },
        { icon: "refresh", title: "Get your link", text: "A personal link and discount code." },
        { icon: "message", title: "Share", text: "Post, review and recommend what you love." },
        { icon: "wallet", title: "Get paid", text: "Monthly, once you’ve earned ৳1,000." },
      ],
    },
    side: { title: "Prefer to talk?", text: "Our team is happy to answer questions before you apply." },
    faqs: [
      { q: "Do I need a big following?", a: "No. We care more about trust and relevance than numbers." },
      { q: "How do I get paid?", a: "By bKash or bank transfer, every month, once you’ve earned ৳1,000." },
      { q: "Can my followers get a discount?", a: "Yes. Your personal code gives them 5% off their first order." },
    ],
    form: {
      title: "Apply to join",
      subtitle: "Tell us a little about you and where you share. We review every application.",
      nameField: "full_name",
      fields: [
        { name: "full_name", label: "Full name", type: "text", placeholder: "e.g. Nusrat Jahan", autoComplete: "name" },
        phone(),
        { name: "email", label: "Email", type: "email", placeholder: "you@example.com", autoComplete: "email" },
        { name: "platform", label: "Main platform", type: "select", options: ["Facebook", "Instagram", "YouTube", "TikTok", "Blog or website", "WhatsApp or Telegram group", "Other"] },
        { name: "profile_link", label: "Profile or page link", type: "url", placeholder: "https://" },
        { name: "audience", label: "Audience size", type: "select", options: ["Under 1k", "1k – 10k", "10k – 50k", "50k – 100k", "100k+"], defaultValue: "1k – 10k" },
        { name: "message", label: "Why do you want to join?", type: "textarea", placeholder: "Tell us about your audience and what you’d share…", full: true },
        { name: "terms", label: "Terms", type: "checkbox", text: "I agree to the affiliate terms", href: "/terms", full: true },
      ],
      note: "We review applications within 5 working days.",
      submit: "Submit application",
    },
  },
  {
    kind: "partnership",
    slug: "become-a-partner",
    nav: "Become a partner",
    metaTitle: "Become a partner",
    title: "Grow together with MIQAT",
    description: "We work with brands, mosques, schools and organisations on collaborations, gifting and community programmes.",
    primary: "Start a conversation",
    secondary: { label: "Ways to partner", anchor: "ways-to-partner" },
    highlights: [
      { icon: "gift", title: "Co-branded gift boxes" },
      { icon: "tag", title: "Special partner pricing" },
      { icon: "user", title: "A dedicated contact person" },
      { icon: "book", title: "Featured in the MIQAT journal" },
    ],
    cards: {
      id: "ways-to-partner",
      eyebrow: "Ways to partner",
      title: "Pick the partnership that fits you",
      items: [
        { icon: "star", title: "Brand collaborations", text: "Create a limited edition or a co-branded collection with us." },
        { icon: "building", title: "Mosques and madrasas", text: "Book drives, Ramadan programmes and prizes for students." },
        { icon: "gift", title: "Corporate gifting", text: "Eid and Ramadan gift boxes for teams and clients, with your branding." },
        { icon: "calendar", title: "Events and campaigns", text: "Gift partners and sponsors for Islamic events and fundraisers." },
      ],
    },
    steps: {
      title: "From first message to launch",
      items: [
        { icon: "message", title: "Tell us about you", text: "Share your idea through the form." },
        { icon: "user", title: "Intro call", text: "We call within 3 working days." },
        { icon: "doc", title: "Proposal", text: "A plan with pricing and timelines." },
        { icon: "box", title: "Launch", text: "We produce, pack and deliver." },
      ],
    },
    side: { title: "Prefer to talk?", text: "Tell us what you have in mind and we’ll help shape it." },
    faqs: [
      { q: "Is there a minimum for corporate gifting?", a: "Yes, usually 20 gift boxes." },
      { q: "How far ahead should we plan for Ramadan or Eid?", a: "At least 4 weeks before the date." },
      { q: "Can you add our logo?", a: "Yes, on boxes, sleeves and cards." },
    ],
    form: {
      title: "Start a conversation",
      subtitle: "Tell us about your organisation and idea. We’ll get back to you within 3 working days.",
      nameField: "full_name",
      orgField: "organisation",
      fields: [
        { name: "organisation", label: "Organisation name", type: "text", placeholder: "e.g. Al-Noor Foundation", autoComplete: "organization" },
        contact,
        phone(),
        { name: "email", label: "Email", type: "email", placeholder: "you@organisation.com", autoComplete: "email" },
        { name: "partnership_type", label: "Partnership type", type: "chips", options: ["Brand collaboration", "Mosque or madrasa", "Corporate gifting", "Event or campaign"], full: true },
        { name: "message", label: "Tell us about your idea", type: "textarea", placeholder: "Quantities, dates, budget or anything that helps…", full: true },
      ],
      note: "We reply within 3 working days.",
      submit: "Send enquiry",
    },
  },
  {
    kind: "wholesale",
    slug: "wholesale",
    nav: "Wholesale orders",
    metaTitle: "Wholesale orders",
    title: "Wholesale for shops and organisations",
    description: "MIQAT panjabis, watches, attar and gift boxes at wholesale prices, delivered all over Bangladesh.",
    primary: "Request a quote",
    secondary: { label: "See pricing", anchor: "pricing" },
    highlights: [
      { icon: "tag", title: "Discounts by volume" },
      { icon: "money", title: "Orders from ৳20,000" },
      { icon: "box", title: "Custom packaging and branding" },
      { icon: "truck", title: "Delivery all over Bangladesh" },
    ],
    cards: {
      id: "who-we-supply",
      eyebrow: "Who it's for",
      title: "For buyers like you",
      items: [
        { icon: "bag", title: "Retail shops" },
        { icon: "card", title: "Online shops" },
        { icon: "gift", title: "Wedding and event gifts" },
        { icon: "people", title: "Corporate buyers" },
      ],
    },
    pricing: {
      eyebrow: "Pricing",
      title: "Simple, tiered pricing",
      text: "The more you order, the more you save. Mix any products; the tier is set by your total order value.",
      rows: [
        { value: "৳20,000 to ৳49,999", discount: "10% off retail", terms: "Payment in advance" },
        { value: "৳50,000 to ৳99,999", discount: "15% off retail", terms: "50% in advance, the rest on delivery" },
        { value: "৳100,000+", discount: "By agreement", terms: "Agreed with you" },
      ],
    },
    steps: {
      title: "Wholesale made simple",
      items: [
        { icon: "message", title: "Request a quote", text: "Tell us what you need." },
        { icon: "doc", title: "Get a price list", text: "Within 2 working days." },
        { icon: "wallet", title: "Confirm and pay", text: "By bank transfer or bKash." },
        { icon: "truck", title: "We deliver", text: "Packed and checked by hand." },
      ],
    },
    side: { title: "Want to talk?", text: "Need a price list today? Call us and we'll send it." },
    faqs: [
      { q: "Can I mix products in one order?", a: "Yes. Your discount tier is set by the total order value." },
      { q: "Can I get samples?", a: "Yes, at retail price. That amount comes off your first wholesale order." },
      { q: "How long does delivery take?", a: "3 to 7 working days, depending on order size and address." },
    ],
    form: {
      title: "Request a quote",
      subtitle: "Tell us which products you want and we'll send prices within 2 working days.",
      nameField: "full_name",
      orgField: "organisation",
      fields: [
        { name: "organisation", label: "Business name", type: "text", placeholder: "e.g. Noor Fashion House", autoComplete: "organization" },
        { name: "business_type", label: "Business type", type: "select", options: ["Retail shop", "Online shop", "Wedding or event", "Corporate buyer", "Other"] },
        { name: "full_name", label: "Contact person", type: "text", placeholder: "Full name", autoComplete: "name" },
        { name: "phone", label: "Phone number", type: "phone" },
        { name: "email", label: "Email", type: "email", placeholder: "you@business.com", autoComplete: "email" },
        { name: "district", label: "District", type: "select", options: BD_DISTRICTS, placeholder: "Choose a district" },
        { name: "products", label: "Products you want", type: "chips", multiple: true, options: ["Panjabi", "Watches", "Attar", "Gift box"], full: true },
        { name: "order_value", label: "Estimated order value", type: "select", options: ["৳20,000 to ৳49,999", "৳50,000 to ৳99,999", "৳100,000+"], full: true },
        { name: "message", label: "Message", type: "textarea", optional: true, placeholder: "Quantities, timing or anything else…", full: true },
      ],
      note: "We'll reply within 2 working days.",
      submit: "Request a quote",
    },
  },
  {
    kind: "press",
    slug: "press",
    nav: "Press inquiries",
    metaTitle: "Press inquiries",
    title: "Press and media",
    description: "Writing about Islamic lifestyle, small businesses or e-commerce in Bangladesh? We’re happy to help.",
    primary: "Contact press team",
    secondary: { label: "Download media kit", anchor: "media-kit" },
    highlights: [
      { icon: "location", title: "Based in Shyamnagar, Satkhira" },
      { icon: "truck", title: "Delivers across Bangladesh" },
      { icon: "bag", title: "Books, wear, attar, honey and gifts" },
      { icon: "verify", title: "Every order checked by hand" },
    ],
    mediaKit: {
      eyebrow: "Media kit",
      title: "Everything you need for your story",
      text: "Logos, brand guidelines and photography, free to use with credit to MIQAT.",
      items: [
        { icon: "star", title: "Logo pack", meta: "Official MIQAT logo · SVG", href: "/miqat-logo.svg" },
        { icon: "book", title: "Brand guidelines", meta: "Colours, type and usage · PDF" },
        { icon: "box", title: "Product photography", meta: "High-resolution images · ZIP" },
        { icon: "user", title: "Founder photo and bio", meta: "PNG + DOC" },
      ],
      topics: [
        "Building a faith-based brand in Bangladesh",
        "Islamic lifestyle and everyday sunnah",
        "Ramadan shopping and gifting trends",
        "Running an online store outside Dhaka",
      ],
    },
    side: { title: "Press contact", text: "For interviews, quotes or product samples, reach us directly. We reply within 1 working day." },
    faqs: [
      { q: "Can I use your product photos?", a: "Yes, with credit to MIQAT." },
      { q: "Can I interview the founder?", a: "Yes. Send your questions and deadline through the form." },
    ],
    form: {
      title: "Send a press request",
      subtitle: "Tell us about your story and deadline, and we’ll get back to you quickly.",
      nameField: "full_name",
      orgField: "organisation",
      fields: [
        { name: "full_name", label: "Full name", type: "text", placeholder: "Your name", autoComplete: "name" },
        { name: "organisation", label: "Publication or outlet", type: "text", placeholder: "e.g. The Daily Star", autoComplete: "organization" },
        { name: "email", label: "Email", type: "email", placeholder: "you@publication.com", autoComplete: "email" },
        { name: "deadline", label: "Deadline", type: "date" },
        { name: "message", label: "Your request", type: "textarea", placeholder: "Interview, quote, samples or images…", full: true },
      ],
      note: "We reply within 1 working day.",
      submit: "Send request",
    },
  },
  {
    kind: "supplier",
    slug: "supplier",
    nav: "Supplier inquiries",
    metaTitle: "Supplier inquiries",
    title: "Supply products to MIQAT",
    description: "Publishers, makers and producers: if you make something good, we’d love to hear from you.",
    primary: "Submit your products",
    secondary: { label: "What we look for", anchor: "what-we-look-for" },
    highlights: [
      { icon: "tag", title: "No listing fees, ever" },
      { icon: "clock", title: "Sample review in 2–3 weeks" },
      { icon: "wallet", title: "Paid on delivery for trial orders" },
      { icon: "star", title: "Featured placement for best sellers" },
    ],
    cards: {
      id: "what-we-look-for",
      eyebrow: "What we look for",
      title: "Products we’d gift to our own family",
      items: [
        { icon: "shield", title: "Authentic and halal", text: "Clear ingredients and sourcing, with no alcohol in fragrance." },
        { icon: "star", title: "Quality we’d gift", text: "Products we’d happily give to our own family." },
        { icon: "book", title: "Honest labelling", text: "Accurate weights, origins and claims." },
        { icon: "truck", title: "Reliable supply", text: "Consistent quality and stock through Ramadan and Eid." },
      ],
      chipsLabel: "Categories we’re sourcing now:",
      chips: ["Bangla and English books", "Modest wear", "Attar and oud", "Honey and dates", "Prayer essentials", "Gift packaging"],
    },
    steps: {
      title: "From first sample to shelf",
      items: [
        { icon: "doc", title: "Submit", text: "Product details and a price list." },
        { icon: "box", title: "Sample review", text: "We test samples within 2–3 weeks." },
        { icon: "bag", title: "Trial order", text: "A small first order to see how it sells." },
        { icon: "people", title: "Long-term partnership", text: "Regular orders and featured placement." },
      ],
    },
    side: { title: "Prefer to talk?", text: "Have a question about sourcing or samples? Call or email our buying team." },
    faqs: [
      { q: "Do you charge a listing fee?", a: "No, never." },
      { q: "How do payments work?", a: "We pay for trial orders on delivery, and agree terms for regular orders." },
      { q: "Do you buy from small makers?", a: "Yes. Many of our best products come from small producers." },
    ],
    form: {
      title: "Submit your products",
      subtitle: "Share your products and pricing. Our buying team reviews every submission.",
      nameField: "full_name",
      orgField: "organisation",
      fields: [
        { name: "organisation", label: "Company or brand name", type: "text", placeholder: "e.g. Sundarban Honey Co.", autoComplete: "organization" },
        contact,
        phone(),
        { name: "email", label: "Email", type: "email", placeholder: "you@company.com", autoComplete: "email" },
        { name: "category", label: "Product category", type: "select", options: ["Bangla and English books", "Modest wear", "Attar and oud", "Honey and dates", "Prayer essentials", "Gift packaging", "Other"], full: true },
        { name: "message", label: "Tell us about your products", type: "textarea", placeholder: "What you make, where it comes from, monthly capacity…", full: true },
        { name: "catalogue", label: "Price list or catalogue", type: "file", hint: "PDF, XLS or images · up to 10 MB", optional: true, full: true },
        { name: "certifications", label: "Certifications", type: "text", optional: true, placeholder: "e.g. BSTI, halal certificate", full: true },
      ],
      note: "We never charge listing fees.",
      submit: "Submit products",
    },
  },
];

export const PARTNER_BASE = "/partner-with-us";
export const partnerHref = (kind: PartnerKind) =>
  `${PARTNER_BASE}/${PARTNER_PAGES.find((p) => p.kind === kind)!.slug}`;
/**
 * Partner pages that are served. All are switched off for now (wholesale hidden Dec 2026);
 * the pages stay in code. Add a kind back here to reopen its page and its links.
 */
export const LIVE_PARTNER_KINDS: PartnerKind[] = [];
export const WHOLESALE_LIVE = LIVE_PARTNER_KINDS.includes("wholesale");
export const getPartnerPage = (slug: string) => PARTNER_PAGES.find((p) => p.slug === slug && LIVE_PARTNER_KINDS.includes(p.kind));
