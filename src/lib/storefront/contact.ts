/** Contact details and form options shared by /contact and every "contact us" entry point. */

export const CONTACT = {
  phoneDisplay: "+880 1848-302978",
  phoneHref: "tel:+8801848302978",
  whatsappHref: "https://wa.me/8801848302978",
  email: "hellomiqat@gmail.com",
  emailHref: "mailto:hellomiqat@gmail.com",
  address: "Shyamnagar, Satkhira",
  mapsHref: "https://www.google.com/maps/search/?api=1&query=Shyamnagar%2C%20Satkhira%2C%20Bangladesh",
} as const;

export const CONTACT_TOPICS = [
  { value: "order", label: "অর্ডার নিয়ে" },
  { value: "product", label: "পণ্য নিয়ে প্রশ্ন" },
  { value: "returns", label: "রিটার্ন ও এক্সচেঞ্জ" },
  { value: "payment", label: "পেমেন্ট" },
  { value: "wholesale", label: "হোলসেল অর্ডার" },
  { value: "other", label: "অন্য কিছু" },
] as const;

export type ContactTopic = (typeof CONTACT_TOPICS)[number]["value"];

export function isContactTopic(v: string | undefined | null): v is ContactTopic {
  return CONTACT_TOPICS.some((t) => t.value === v);
}

/** Link to the contact form, optionally pre-selecting a topic. */
export function contactHref(topic?: ContactTopic) {
  return topic ? `/contact?topic=${topic}#message` : "/contact";
}
