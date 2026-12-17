/** DEMO (English site): category names are stored in Bangla in the database; shoppers see them in English. */
const EN: Record<string, string> = {
  "আতর": "Attar",
  "নামসহ হাদিয়া ফ্রেম": "Named hadiya frames",
  "গিফট বক্স": "Gift box",
  "নিকাহনামা": "Nikahnama",
  "পাঞ্জাবি": "Panjabi",
  "ঘড়ি": "Watches",
};

export const enCategory = <T extends string | null | undefined>(name: T): T => (name ? ((EN[name] ?? name) as T) : name);
