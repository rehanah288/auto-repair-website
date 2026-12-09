import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { ScrollMotion } from "@/components/ScrollMotion";
import { Footer, FloatingWhatsApp, PlaceholderBanner, TopBar } from "@/components/Chrome";
import { Booking } from "@/components/sections/Booking";
import { Collision } from "@/components/sections/Collision";
import { Gallery } from "@/components/sections/Gallery";
import { Hero } from "@/components/sections/Hero";
import { Contact, CtaBanner, Faq } from "@/components/sections/Info";
import { Reviews } from "@/components/sections/Reviews";
import { Services } from "@/components/sections/Services";
import { Workshop } from "@/components/sections/Workshop";
import { onlineBookingEnabled } from "@/config/supabase";
import { isLocale, site, whatsappLink } from "@/config/site";
import { getDictionary } from "@/dictionaries";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const bookHref = whatsappLink(t.whatsapp.general);

  return (
    <>
      <a
        href="#main"
        className="sr-only z-[60] rounded-full bg-ink px-5 py-3 text-white focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
      >
        {t.skip}
      </a>
      <PlaceholderBanner text={t.banner} />
      <TopBar lang={lang} />
      <Header lang={lang} nav={t.nav} bookHref={bookHref} />

      <main id="main" className="pt-2 sm:pt-3">
        <Hero lang={lang} t={t.hero} bookHref={bookHref} />
        <Services t={t.services} waPrefix={t.whatsapp.service} />
        <Workshop t={t.workshop} promise={t.promise} />
        <Collision t={t.collision} brands={t.brands} />
        <Gallery t={t.gallery} />
        {site.showReviews && <Reviews t={t.reviews} />}
        <Booking
          t={t.booking}
          services={t.services.items}
          phoneLabel={t.contact.phone}
          online={
            onlineBookingEnabled
              ? { href: `/${lang}/book`, title: t.online.title, body: t.online.intro, cta: t.nav.bookOnline }
              : undefined
          }
        />
        <Faq t={t.faq} />
        <Contact lang={lang} t={t.contact} />
        <CtaBanner t={t.cta} bookHref={onlineBookingEnabled ? `/${lang}/book` : "#book"} />
      </main>

      <Footer lang={lang} t={t.footer} nav={t.nav} services={t.services.items} />
      <FloatingWhatsApp href={bookHref} label={t.whatsapp.floating} />
      <ScrollMotion rtl={lang === "ur"} />
    </>
  );
}
