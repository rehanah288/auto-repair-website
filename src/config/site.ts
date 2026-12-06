/**
 * ─────────────────────────────────────────────────────────────
 *  BUSINESS DETAILS: edit this file to rebrand the website.
 * ─────────────────────────────────────────────────────────────
 *  Everything below is PLACEHOLDER content. Replace it with the
 *  workshop's real name, numbers, address and stats, then set
 *  `isPlaceholder` to false to remove the "preview" banner and
 *  the "Sample" tags on stats and reviews.
 *
 *  Colours live in src/app/globals.css (:root block).
 *  The logo mark lives in src/components/Logo.tsx.
 */
export const site = {
  isPlaceholder: true,

  name: { en: "Khyber Auto Works", ur: "خیبر آٹو ورکس" },
  shortName: { en: "Khyber", ur: "خیبر" },
  subName: { en: "Auto Works", ur: "آٹو ورکس" },

  /** International format, digits only, no "+" (used for wa.me links). */
  whatsapp: "923000000000",
  /** Shown on the page and used for tel: links. */
  phoneDisplay: "+92 300 0000000",
  phoneHref: "+923000000000",
  email: "info@example.com",

  address: {
    en: "Main Ring Road, Hayatabad, Peshawar, Khyber Pakhtunkhwa",
    ur: "مین رنگ روڈ، حیات آباد، پشاور، خیبر پختونخوا",
  },
  /** Used for the embedded Google Map. Replace with the exact place name or coordinates. */
  mapQuery: "Hayatabad, Peshawar, Pakistan",

  hours: {
    en: [
      { days: "Saturday – Thursday", time: "9:00 AM – 7:00 PM" },
      { days: "Friday", time: "2:30 PM – 7:00 PM" },
    ],
    ur: [
      { days: "ہفتہ تا جمعرات", time: "صبح 9 بجے – شام 7 بجے" },
      { days: "جمعہ", time: "دوپہر 2:30 – شام 7 بجے" },
    ],
  },

  socials: {
    facebook: "https://facebook.com/",
    instagram: "https://instagram.com/",
  },

  stats: {
    years: "10+",
    cars: "5,000+",
    rating: "4.9",
  },
} as const;

export const locales = ["en", "ur"] as const;
export type Locale = (typeof locales)[number];

export const isLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);

export function whatsappLink(message: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}
