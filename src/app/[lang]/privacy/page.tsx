import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { legal } from "@/content/legal";
import { isLocale, site } from "@/config/site";
import { getDictionary } from "@/dictionaries";

export async function generateMetadata({ params }: PageProps<"/[lang]/privacy">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return { title: `${legal[lang].privacy.title} | ${site.name[lang]}` };
}

export default async function Page({ params }: PageProps<"/[lang]/privacy">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const doc = legal[lang].privacy;

  return (
    <PageShell lang={lang} t={t} eyebrow={doc.updated} title={doc.title} intro={doc.intro}>
      <div className="space-y-8">
        {doc.sections.map((s) => (
          <section key={s.h}>
            <h2 className="text-xl font-medium">{s.h}</h2>
            {s.p.map((p) => (
              <p key={p} className="mt-3 leading-relaxed text-ink-2">
                {p}
              </p>
            ))}
          </section>
        ))}
      </div>
    </PageShell>
  );
}
