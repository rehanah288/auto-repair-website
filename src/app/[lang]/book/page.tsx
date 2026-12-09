import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OnlineBooking } from "@/components/booking/OnlineBooking";
import { PageShell } from "@/components/PageShell";
import { WhatsAppIcon } from "@/components/ui";
import { onlineBookingEnabled } from "@/config/supabase";
import { isLocale, site, whatsappLink } from "@/config/site";
import { getDictionary } from "@/dictionaries";

export async function generateMetadata({ params }: PageProps<"/[lang]/book">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = await getDictionary(lang);
  return { title: `${t.online.title} | ${site.name[lang]}`, description: t.online.intro };
}

export default async function BookPage({ params }: PageProps<"/[lang]/book">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const [t, en] = await Promise.all([getDictionary(lang), getDictionary("en")]);

  return (
    <PageShell lang={lang} t={t} eyebrow={t.online.eyebrow} title={t.online.title} intro={t.online.intro} wide>
      {onlineBookingEnabled ? (
        <OnlineBooking
          lang={lang}
          t={t.online}
          login={t.login}
          services={t.services.items}
          servicesEn={en.services.items}
          whatsappMessage={t.whatsapp.general}
        />
      ) : (
        <div className="max-w-xl">
          <h2 className="text-2xl font-medium">{t.online.unavailableTitle}</h2>
          <p className="mt-3 text-ink-2">{t.online.unavailableBody}</p>
          <a
            href={whatsappLink(t.whatsapp.general)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-[#1f8f4e] px-6 font-medium text-white"
          >
            <WhatsAppIcon className="size-5" />
            {t.online.whatsappAltLink}
          </a>
        </div>
      )}
    </PageShell>
  );
}
