import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminApp } from "@/components/admin/AdminApp";
import { PageShell } from "@/components/PageShell";
import { isLocale } from "@/config/site";
import { getDictionary } from "@/dictionaries";

export const metadata: Metadata = {
  title: "Admin | Auto Repair Shop",
  robots: { index: false, follow: false },
};

/** Owner's page. Access is enforced by the database (only phones/emails in `admins` can read bookings). */
export default async function AdminPage({ params }: PageProps<"/[lang]/admin">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const [t, en] = await Promise.all([getDictionary(lang), getDictionary("en")]);

  return (
    <div lang="en" dir="ltr">
      <PageShell lang={lang} t={t} eyebrow="Workshop admin" title="Bookings dashboard" wide>
        <AdminApp lang="en" login={en.login} />
      </PageShell>
    </div>
  );
}
