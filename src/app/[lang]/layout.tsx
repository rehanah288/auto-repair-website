import type { Metadata, Viewport } from "next";
import { Noto_Nastaliq_Urdu, Outfit } from "next/font/google";
import { notFound } from "next/navigation";
import { isLocale, locales, site } from "@/config/site";
import { getDictionary } from "@/dictionaries";
import "../globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

const nastaliq = Noto_Nastaliq_Urdu({
  variable: "--font-nastaliq",
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  preload: false,
});

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = await getDictionary(lang);
  const title = `${site.name[lang]} | ${dict.meta.title}`;
  return {
    title,
    description: dict.meta.description,
    alternates: { languages: { en: "/en", ur: "/ur" } },
    openGraph: { title, description: dict.meta.description, locale: lang === "ur" ? "ur_PK" : "en_PK", type: "website" },
  };
}

export const viewport: Viewport = {
  themeColor: "#f3eee7",
};

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  return (
    <html
      lang={lang}
      dir={lang === "ur" ? "rtl" : "ltr"}
      className={`${outfit.variable} ${nastaliq.variable} antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-dvh font-sans">
        {/* Enables entrance animations only when JS runs; content stays visible otherwise. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        {children}
      </body>
    </html>
  );
}
