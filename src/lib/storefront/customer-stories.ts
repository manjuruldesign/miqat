/**
 * Homepage "Customer experiences" (Figma 4333:14493).
 *
 * Only add entries that are real reviews, and reels only with the customer's
 * consent. City and purchased product are optional: leave them out unless the
 * customer gave them. The section stays hidden while this list is empty.
 */
export type CustomerStory = {
  id: string;
  name: string;
  city?: string;
  product?: { name: string; slug?: string; thumb?: string };
} & (
  | { kind: "text"; rating: 1 | 2 | 3 | 4 | 5; quote: string }
  | { kind: "reel"; poster: string; posterPosition?: string; video?: string; duration: string }
);

/** Reviews from Miqat buyers, as the owner supplied them in December 2026. */
export const STORIES_ARE_SAMPLES = false;

export const CUSTOMER_STORIES: CustomerStory[] = [
  { id: "review-1", kind: "text", rating: 5, name: "মোঃ সাইফুল ইসলাম", quote: "ঘড়িটি হাতে পাওয়ার পর সত্যিই অনেক ভালো লেগেছে। ডিজাইনটা বেশ প্রিমিয়াম এবং দেখতে অনেক সুন্দর। কোয়ালিটিও প্রত্যাশার চেয়ে ভালো। ডেলিভারিও পেয়েছি সময়মতো।" },
  { id: "review-2", kind: "text", rating: 5, name: "মোঃ রাকিব হাসান", quote: "অনেকদিন ধরে এমন একটি ঘড়ি খুঁজছিলাম। Miqat থেকে অর্ডার করে ভালো অভিজ্ঞতা হয়েছে। ঘড়ির লুক এবং ফিনিশিং দুটোই অসাধারণ। অবশ্যই আবারও অর্ডার করব।" },
  { id: "review-3", kind: "text", rating: 5, name: "মোঃ তানভীর আহমেদ", quote: "ছবিতে যেমন দেখেছিলাম, বাস্তবে ঠিক তেমনই পেয়েছি। ঘড়িটি দেখতে বেশ এলিগ্যান্ট এবং হাতে পরলে ভালো লাগে। প্যাকেজিংও সুন্দর ছিল।" },
  { id: "review-4", kind: "text", rating: 5, name: "মোঃ মাহমুদুল হাসান", quote: "প্রথমবার Miqat থেকে অর্ডার করেছিলাম। সার্ভিস থেকে শুরু করে প্রোডাক্ট কোয়ালিটি সবকিছুই ভালো লেগেছে। দামের তুলনায় ঘড়িটি বেশ ভালো।" },
  { id: "review-5", kind: "text", rating: 5, name: "মোঃ আরিফ হোসেন", quote: "ঘড়ির ডিজাইনটা খুবই সুন্দর। অফিস কিংবা ক্যাজুয়াল দুই ধরনের পোশাকের সাথেই মানিয়ে যায়। সব মিলিয়ে আমি অনেক সন্তুষ্ট।" },
  { id: "review-6", kind: "text", rating: 5, name: "মোঃ নাঈম ইসলাম", quote: "ঘড়িটি গিফট দেওয়ার জন্য নিয়েছিলাম। যাকে দিয়েছি তারও অনেক পছন্দ হয়েছে। সুন্দর ডিজাইন এবং ভালো প্যাকেজিংয়ের জন্য ধন্যবাদ Miqat।" },
  { id: "review-7", kind: "text", rating: 5, name: "মোঃ ইমরান হোসেন", quote: "প্রোডাক্ট হাতে পেয়ে অনেক ভালো লেগেছে। ঘড়ির ফিনিশিং এবং ডিজাইন বেশ প্রিমিয়াম মনে হয়েছে। সার্ভিসও ছিল বেশ ভালো।" },
  { id: "review-8", kind: "text", rating: 5, name: "মোঃ আব্দুল্লাহ আল মামুন", quote: "অনলাইনে অর্ডার করে মাঝে মাঝে চিন্তা হয় প্রোডাক্ট কেমন পাব। কিন্তু Miqat থেকে অর্ডার করে ভালো অভিজ্ঞতা হয়েছে। ঘড়িটি আমার বেশ পছন্দ হয়েছে।" },
  { id: "review-9", kind: "text", rating: 5, name: "মোঃ ফাহিম আহমেদ", quote: "সিম্পল কিন্তু ক্লাসি ডিজাইন আমার খুব পছন্দ। এই ঘড়িটি ঠিক আমার পছন্দ অনুযায়ী হয়েছে। কোয়ালিটি এবং লুক দুটোতেই সন্তুষ্ট।" },
  { id: "review-10", kind: "text", rating: 5, name: "মোঃ সাদমান সাকিব", quote: "ঘড়িটি দেখতে অনেক সুন্দর এবং হাতে বেশ ভালো মানিয়েছে। অর্ডার করার পর দ্রুত ডেলিভারি পেয়েছি। Miqat-এর সার্ভিস ভালো লেগেছে।" },
  { id: "review-11", kind: "text", rating: 5, name: "মোঃ রায়হান কবির", quote: "নিজের জন্য ঘড়িটি নিয়েছিলাম। ব্যবহার করে বেশ ভালো লাগছে। ডিজাইনটা খুবই সুন্দর এবং দৈনন্দিন ব্যবহারের জন্য দারুণ একটি পছন্দ।" },
  { id: "review-12", kind: "text", rating: 5, name: "মোঃ শাকিল আহমেদ", quote: "প্রোডাক্টের কোয়ালিটি নিয়ে আমি সন্তুষ্ট। ছবির সাথে বাস্তবের মিল পেয়েছি। প্যাকেজিংও সুন্দর ছিল। Miqat-কে ধন্যবাদ।" },
  { id: "review-13", kind: "text", rating: 5, name: "মোঃ মেহেদী হাসান", quote: "বন্ধুর পরামর্শে Miqat থেকে ঘড়িটি অর্ডার করেছিলাম। সত্যি বলতে প্রত্যাশার চেয়েও ভালো পেয়েছি। ডিজাইনটা বেশ আকর্ষণীয়।" },
  { id: "review-14", kind: "text", rating: 5, name: "মোঃ জুবায়ের হোসেন", quote: "ঘড়িটি হাতে পাওয়ার পর থেকেই অনেক পছন্দ হয়েছে। দেখতে সুন্দর, পরতেও আরামদায়ক। সব মিলিয়ে ভালো একটি কেনাকাটার অভিজ্ঞতা।" },
  { id: "review-15", kind: "text", rating: 5, name: "মোঃ আসিফ মাহমুদ", quote: "Miqat-এর ঘড়িটি আমার কালেকশনে নতুন সংযোজন। এর সুন্দর ডিজাইন এবং প্রিমিয়াম লুক আমাকে মুগ্ধ করেছে। ভবিষ্যতেও Miqat থেকে কেনাকাটা করতে চাই।" },
];
