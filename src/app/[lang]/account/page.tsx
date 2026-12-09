import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AccountView } from "@/components/booking/AccountView";
import { PageShell } from "@/components/PageShell";
import { isLocale, site } from "@/config/site";
import { getDictionary } from "@/dictionaries";

export async function generateMetadata({ params }: PageProps<"/[lang]/account">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = await getDictionary(lang);
  return { title: `${t.account.title} | ${site.name[lang]}`, robots: { index: false } };
}

export default async function AccountPage({ params }: PageProps<"/[lang]/account">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = await getDictionary(lang);

  return (
    <PageShell lang={lang} t={t} eyebrow={t.account.eyebrow} title={t.account.title}>
      <AccountView lang={lang} t={t.account} login={t.login} errors={t.online.errors} />
    </PageShell>
  );
}
