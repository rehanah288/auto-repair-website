"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { CalendarClock, Phone } from "lucide-react";
import { site, whatsappLink } from "@/config/site";
import type { Dictionary } from "@/dictionaries/en";
import { Eyebrow, SectionTitle, WhatsAppIcon } from "../ui";

type Field = "name" | "car" | "service";
type Errors = Partial<Record<Field, string>>;

export function Booking({
  t,
  services,
  phoneLabel,
  online,
}: {
  t: Dictionary["booking"];
  services: Dictionary["services"]["items"];
  phoneLabel: string;
  /** Shown when online booking is switched on. */
  online?: { href: string; title: string; body: string; cta: string };
}) {
  const [errors, setErrors] = useState<Errors>({});
  const formRef = useRef<HTMLFormElement>(null);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const get = (k: string) => String(data.get(k) ?? "").trim();
    const values = {
      name: get("name"),
      car: get("car"),
      service: get("service"),
      date: get("date"),
      notes: get("notes"),
    };

    const next: Errors = {};
    if (!values.name) next.name = t.errors.name;
    if (!values.car) next.car = t.errors.car;
    if (!values.service) next.service = t.errors.service;
    setErrors(next);

    const firstInvalid = (["name", "car", "service"] as Field[]).find((f) => next[f]);
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    const lines = [
      t.msg.hello,
      `${t.msg.name}: ${values.name}`,
      `${t.msg.car}: ${values.car}`,
      `${t.msg.service}: ${values.service}`,
      values.date && `${t.msg.date}: ${values.date}`,
      values.notes && `${t.msg.notes}: ${values.notes}`,
    ].filter(Boolean);

    const url = whatsappLink(lines.join("\n"));
    const win = window.open(url, "_blank", "noopener,noreferrer");
    if (!win) window.location.href = url;
  }

  const inputBase =
    "mt-2 block w-full rounded-xl border bg-white px-4 text-base text-ink placeholder:text-ink-2/60 transition-colors duration-200 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25";
  const border = (f: Field) => (errors[f] ? "border-red-600" : "border-line");
  // Set when the field is used: reading the clock during prerender would bake a stale date into the static page.
  const setMinToday = (el: HTMLInputElement) => {
    el.min = new Date().toISOString().slice(0, 10);
  };

  return (
    <section id="book" aria-labelledby="book-title" className="px-5 pt-24 sm:px-8 sm:pt-32">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <Eyebrow>{t.eyebrow}</Eyebrow>
          <SectionTitle id="book-title" className="mt-4">
            {t.title}
          </SectionTitle>
          <p className="mt-6 max-w-md text-pretty text-lg leading-relaxed text-ink-2">{t.intro}</p>
          {online && (
            <div className="mt-8 rounded-2xl border border-accent/30 bg-accent-soft p-5">
              <p className="flex items-center gap-2 font-medium text-ink">
                <CalendarClock className="size-5 text-accent" aria-hidden="true" />
                {online.title}
              </p>
              <p className="mt-1.5 text-ink-2">{online.body}</p>
              <Link
                href={online.href}
                className="mt-4 inline-flex h-11 items-center rounded-full bg-ink px-5 font-medium text-white transition-colors hover:bg-accent"
              >
                {online.cta}
              </Link>
            </div>
          )}
          <ol className="mt-10 space-y-5">
            {t.steps.map((step, i) => (
              <li key={step} className="flex items-center gap-4">
                <span className="font-latin flex size-10 shrink-0 items-center justify-center rounded-full border border-accent/40 text-accent">
                  {i + 1}
                </span>
                <span className="text-lg">{step}</span>
              </li>
            ))}
          </ol>
          <a
            href={`tel:${site.phoneHref}`}
            className="mt-10 inline-flex items-center gap-3 rounded-full py-2 text-ink-2 transition-colors hover:text-accent"
          >
            <span className="flex size-10 items-center justify-center rounded-full bg-surface-2">
              <Phone className="size-4" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-sm">{phoneLabel}</span>
              <span className="font-latin block text-lg text-ink" dir="ltr">
                {site.phoneDisplay}
              </span>
            </span>
          </a>
        </div>

        <form
          ref={formRef}
          onSubmit={onSubmit}
          noValidate
          className="rounded-[1.75rem] bg-surface p-6 shadow-[0_30px_80px_-40px_rgba(28,25,23,0.35)] sm:p-10 lg:col-span-7"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="bk-name" className="font-medium">
                {t.name} <span className="text-sm font-normal text-ink-2">({t.required})</span>
              </label>
              <input
                id="bk-name"
                name="name"
                autoComplete="name"
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "bk-name-err" : undefined}
                className={`${inputBase} h-12 ${border("name")}`}
              />
              {errors.name && (
                <p id="bk-name-err" className="mt-1.5 text-sm text-red-700">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="bk-car" className="font-medium">
                {t.car} <span className="text-sm font-normal text-ink-2">({t.required})</span>
              </label>
              <input
                id="bk-car"
                name="car"
                aria-invalid={!!errors.car}
                aria-describedby={errors.car ? "bk-car-err bk-car-hint" : "bk-car-hint"}
                className={`${inputBase} h-12 ${border("car")}`}
              />
              <p id="bk-car-hint" className="mt-1.5 text-sm text-ink-2">
                {t.carHint}
              </p>
              {errors.car && (
                <p id="bk-car-err" className="mt-1 text-sm text-red-700">
                  {errors.car}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="bk-service" className="font-medium">
                {t.service} <span className="text-sm font-normal text-ink-2">({t.required})</span>
              </label>
              <select
                id="bk-service"
                name="service"
                defaultValue=""
                aria-invalid={!!errors.service}
                aria-describedby={errors.service ? "bk-service-err" : undefined}
                className={`${inputBase} h-12 cursor-pointer ${border("service")}`}
              >
                <option value="" disabled>
                  {t.servicePlaceholder}
                </option>
                {services.map((s) => (
                  <option key={s.id} value={s.title}>
                    {s.title}
                  </option>
                ))}
                <option value={t.other}>{t.other}</option>
              </select>
              {errors.service && (
                <p id="bk-service-err" className="mt-1.5 text-sm text-red-700">
                  {errors.service}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="bk-date" className="font-medium">
                {t.date}
              </label>
              <input id="bk-date" name="date" type="date"
                onFocus={(e) => setMinToday(e.currentTarget)}
                onPointerDown={(e) => setMinToday(e.currentTarget)}
                className={`${inputBase} h-12 border-line`} />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="bk-notes" className="font-medium">
                {t.notes}
              </label>
              <textarea
                id="bk-notes"
                name="notes"
                rows={3}
                aria-describedby="bk-notes-hint"
                className={`${inputBase} resize-y border-line py-3`}
              />
              <p id="bk-notes-hint" className="mt-1.5 text-sm text-ink-2">
                {t.notesHint}
              </p>
            </div>
          </div>

          <button
            type="submit"
            className="mt-8 inline-flex h-13 w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-accent px-6 text-[1.05rem] font-medium text-white transition-colors duration-200 hover:bg-accent-hover sm:w-auto"
          >
            <WhatsAppIcon className="size-5" />
            {t.submit}
          </button>
        </form>
      </div>
    </section>
  );
}
