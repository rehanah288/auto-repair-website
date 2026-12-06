/**
 * ─────────────────────────────────────────────────────────────
 *  BUSINESS DETAILS: edit this file to rebrand the website.
 * ─────────────────────────────────────────────────────────────
 *  Name, numbers, address and hours for the workshop.
 *
 *  Colours live in src/app/globals.css (:root block).
 *  The logo mark lives in src/components/ui.tsx.
 */
export const site = {
  /** true shows the "preview" banner and "Sample" tags. */
  isPlaceholder: false,
  /** Turn on once real customer reviews are added to the dictionaries. */
  showReviews: false,

  name: { en: "Auto Repair Shop", ur: "آٹو ریپیئر شاپ" },
  shortName: { en: "Auto Repair", ur: "آٹو ریپیئر" },
  subName: { en: "Shop", ur: "شاپ" },

  /** International format, digits only, no "+" (used for wa.me links). */
  whatsapp: "923111797161",
  /** Shown on the page and used for tel: links. */
  phoneDisplay: "0311 1797161",
  phoneHref: "+923111797161",
  /** Leave empty to hide. */
  email: "",

  address: {
    en: "Sector E-9, Phase 7, Hayatabad, Peshawar",
    ur: "سیکٹر ای-9، فیز 7، حیات آباد، پشاور",
  },
  /** Used for the embedded Google Map. Replace with the exact place name or coordinates. */
  mapQuery: "Sector E-9, Phase 7, Hayatabad, Peshawar, Pakistan",

  hours: {
    en: [{ days: "Monday – Sunday", time: "9:00 AM – 5:00 PM" }],
    ur: [{ days: "پیر تا اتوار", time: "صبح 9 بجے – شام 5 بجے" }],
  },

  /** Leave empty to hide the icon. */
  socials: {
    facebook: "",
    instagram: "",
  },
} as const;

export const locales = ["en", "ur"] as const;
export type Locale = (typeof locales)[number];

export const isLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);

export function whatsappLink(message: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}
