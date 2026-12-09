import type { ReactNode } from "react";
import { whatsappLink, type Locale } from "@/config/site";
import type { Dictionary } from "@/dictionaries/en";
import { FloatingWhatsApp, Footer, TopBar } from "./Chrome";
import { Header } from "./Header";
import { Eyebrow } from "./ui";

/** Header + footer frame for the inner pages (booking, account, admin, policies). */
export function PageShell({
  lang,
  t,
  eyebrow,
  title,
  intro,
  children,
  wide = false,
}: {
  lang: Locale;
  t: Dictionary;
  eyebrow: string;
  title: string;
  intro?: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-[60] rounded-full bg-ink px-5 py-3 text-white focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
      >
        {t.skip}
      </a>
      <TopBar lang={lang} />
      <Header lang={lang} nav={t.nav} bookHref={whatsappLink(t.whatsapp.general)} home={false} />
      <main id="main" className="px-5 pt-12 sm:px-8 sm:pt-16">
        <div className={`mx-auto ${wide ? "max-w-6xl" : "max-w-3xl"}`}>
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className="section-title mt-4 text-balance text-[2.1rem] font-light leading-[1.08] tracking-[-0.02em] sm:text-5xl">
            {title}
          </h1>
          {intro && <p className="mt-5 max-w-2xl text-pretty text-lg leading-relaxed text-ink-2">{intro}</p>}
          <div className="mt-10 rounded-[1.75rem] bg-surface p-6 shadow-[0_30px_80px_-40px_rgba(28,25,23,0.35)] sm:p-10">
            {children}
          </div>
        </div>
      </main>
      <Footer lang={lang} t={t.footer} nav={t.nav} services={t.services.items} />
      <FloatingWhatsApp href={whatsappLink(t.whatsapp.general)} label={t.whatsapp.floating} />
    </>
  );
}
