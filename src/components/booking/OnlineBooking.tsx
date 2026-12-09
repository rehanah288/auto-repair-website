"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { CalendarCheck2, Check, Clock, Wrench } from "lucide-react";
import {
  addDays,
  bookingErrorKey,
  formatDateTime,
  formatDay,
  formatTime,
  workshopToday,
  type BlockedDay,
  type Booking,
  type Settings,
  type Slot,
} from "@/lib/booking";
import { getSupabase } from "@/lib/supabase/client";
import { whatsappLink } from "@/config/site";
import type { Dictionary } from "@/dictionaries/en";
import { WhatsAppIcon } from "../ui";
import { PhoneLogin } from "./PhoneLogin";
import { useSession } from "./useSession";
import { Field, PrimaryButton, inputClass } from "./ui";

type Step = "pick" | "login" | "details" | "done";
type ServiceOption = { id: string; label: string; stored: string };

const MAX_DAYS_SHOWN = 14;
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function OnlineBooking({
  lang,
  t,
  login,
  services,
  servicesEn,
  whatsappMessage,
}: {
  lang: string;
  t: Dictionary["online"];
  login: Dictionary["login"];
  services: Dictionary["services"]["items"];
  /** English titles are stored, so the owner's SMS and admin page read the same in both languages. */
  servicesEn: Dictionary["services"]["items"];
  whatsappMessage: string;
}) {
  const { session } = useSession();
  const [step, setStep] = useState<Step>("pick");
  const [settings, setSettings] = useState<Settings | null>(null);
  const [days, setDays] = useState<{ day: string; closed: boolean }[]>([]);
  const [day, setDay] = useState<string | null>(null);
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [slot, setSlot] = useState<string | null>(null);
  const [service, setService] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [profile, setProfile] = useState<{ full_name: string | null; email: string | null } | null>(null);
  const topRef = useRef<HTMLDivElement>(null);

  const options: ServiceOption[] = [
    ...services.map((s, i) => ({ id: s.id, label: s.title, stored: servicesEn[i]?.title ?? s.title })),
    { id: "other", label: t.other, stored: "Other / not sure" },
  ];

  const loadSlots = useCallback(
    (d: string) => {
      setSlots(null);
      getSupabase()
        .rpc("get_availability", { p_day: d })
        .then(({ data, error: err }) => {
          if (err) setError(t.errors.generic);
          setSlots((data ?? []) as Slot[]);
        });
    },
    [t.errors.generic],
  );

  const chooseDay = (d: string) => {
    setDay(d);
    setSlot(null);
    loadSlots(d);
  };

  // Settings + closed days → the list of bookable days (in workshop time).
  useEffect(() => {
    const supabase = getSupabase();
    Promise.all([
      supabase.from("settings").select("*").single(),
      supabase.from("blocked_days").select("day, reason"),
    ]).then(([s, b]) => {
      if (s.error || !s.data) {
        setError(t.errors.generic);
        return;
      }
      const cfg = s.data as Settings;
      const blocked = new Set(((b.data ?? []) as BlockedDay[]).map((d) => d.day));
      const today = workshopToday();
      const count = Math.min(cfg.booking_days_ahead, MAX_DAYS_SHOWN - 1) + 1;
      const list = Array.from({ length: count }, (_, i) => {
        const d = addDays(today, i);
        return { day: d, closed: blocked.has(d) };
      });
      setSettings(cfg);
      setDays(list);
      // Start on the first open day that still has times left (late in the day, today is often over).
      const open = list.filter((d) => !d.closed).map((d) => d.day);
      (async () => {
        for (const d of open.slice(0, 3)) {
          const { data } = await supabase.rpc("get_availability", { p_day: d });
          if ((data as Slot[] | null)?.length) return chooseDay(d);
        }
        if (open[0]) chooseDay(open[0]);
      })();
    });
    // Runs once on mount; chooseDay only touches state setters and the stable loader.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Pre-fill name/email for returning customers.
  useEffect(() => {
    if (!session) return;
    getSupabase()
      .from("profiles")
      .select("full_name, email")
      .eq("id", session.user.id)
      .maybeSingle()
      .then(({ data }) => setProfile(data ?? { full_name: null, email: null }));
  }, [session]);

  const goTo = (next: Step) => {
    setStep(next);
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  function onContinue() {
    const errs: Record<string, string> = {};
    if (!service) errs.service = t.errors.service;
    if (!slot) errs.time = t.errors.time;
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;
    setError("");
    goTo(session ? "details" : "login");
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const get = (k: string) => String(data.get(k) ?? "").trim();
    const values = { name: get("name"), car: get("car"), email: get("email"), notes: get("notes") };
    const errs: Record<string, string> = {};
    if (values.name.length < 2) errs.name = t.errors.name;
    if (values.car.length < 2) errs.car = t.errors.car;
    if (values.email && !EMAIL_RE.test(values.email)) errs.email = t.errors.email;
    if (!data.get("agree")) errs.agree = t.errors.agree;
    setFieldErrors(errs);
    const first = ["name", "car", "email", "agree"].find((k) => errs[k]);
    if (first) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setBusy(true);
    setError("");
    const chosen = options.find((o) => o.id === service);
    const { data: row, error: err } = await getSupabase().rpc("create_booking", {
      p_slot_start: slot,
      p_service: chosen?.stored ?? service,
      p_car: values.car,
      p_name: values.name,
      p_email: values.email || null,
      p_notes: values.notes || null,
    });
    setBusy(false);

    if (err) {
      const key = bookingErrorKey(err.message);
      setError(t.errors[key]);
      if (key === "slot_full" || key === "slot_unavailable") {
        setSlot(null);
        if (day) loadSlots(day);
        goTo("pick");
      }
      return;
    }
    setBooking(row as Booking);
    setProfile((p) => ({ full_name: values.name, email: values.email || p?.email || null }));
    goTo("done");
  }

  const stepIndex = { pick: 0, login: 1, details: 2, done: 3 }[step];
  const chosenLabel = options.find((o) => o.id === service)?.label;

  return (
    <div ref={topRef} className="scroll-mt-28">
      {step !== "done" && (
        <ol className="mb-8 flex flex-wrap gap-2" aria-label="Steps">
          {t.steps.map((label, i) => (
            <li
              key={label}
              aria-current={i === stepIndex ? "step" : undefined}
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm ${
                i === stepIndex
                  ? "bg-ink text-white"
                  : i < stepIndex
                    ? "bg-accent-soft text-accent-hover"
                    : "bg-surface-2 text-ink-2"
              }`}
            >
              <span className="font-latin">{i < stepIndex ? <Check className="size-3.5" aria-hidden="true" /> : i + 1}</span>
              {label}
            </li>
          ))}
        </ol>
      )}

      {error && (
        <p role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800">
          {error}
        </p>
      )}

      {step !== "pick" && step !== "done" && slot && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface-2 px-5 py-4">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <span className="inline-flex items-center gap-2">
              <Wrench className="size-4 text-accent" aria-hidden="true" />
              {chosenLabel}
            </span>
            <span className="inline-flex items-center gap-2">
              <Clock className="size-4 text-accent" aria-hidden="true" />
              {formatDateTime(slot, lang)}
            </span>
          </div>
          <button type="button" onClick={() => goTo("pick")} className="min-h-11 text-sm font-medium text-accent hover:underline">
            {t.change}
          </button>
        </div>
      )}

      {step === "pick" && (
        <div className="space-y-8">
          <Field id="ob-service" label={t.service} error={fieldErrors.service}>
            {(aria) => (
              <select
                {...aria}
                value={service}
                onChange={(e) => setService(e.target.value)}
                className={`${inputClass(!!fieldErrors.service)} h-12 cursor-pointer sm:max-w-md`}
              >
                <option value="" disabled>
                  {t.servicePlaceholder}
                </option>
                {options.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </select>
            )}
          </Field>

          <fieldset className="min-w-0">
            <legend className="font-medium">{t.date}</legend>
            {!settings ? (
              <p className="mt-3 text-ink-2">{t.loading}</p>
            ) : (
              <div className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-2">
                {days.map(({ day: d, closed }) => {
                  const selected = d === day;
                  return (
                    <button
                      key={d}
                      type="button"
                      disabled={closed}
                      aria-pressed={selected}
                      onClick={() => chooseDay(d)}
                      className={`flex min-w-[4.5rem] shrink-0 flex-col items-center rounded-2xl border px-3 py-2.5 text-sm transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-45 ${
                        selected ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-ink"
                      }`}
                    >
                      <span>{formatDay(d, lang, { day: undefined, month: undefined })}</span>
                      <span className="font-latin text-xl font-medium">{Number(d.slice(8))}</span>
                      <span className={selected ? "text-white/70" : "text-ink-2"}>
                        {formatDay(d, lang, { weekday: undefined, day: undefined })}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </fieldset>

          <fieldset className="min-w-0" aria-describedby={fieldErrors.time ? "ob-time-err" : undefined}>
            <legend className="font-medium">{t.time}</legend>
            {day && slots === null && <p className="mt-3 text-ink-2">{t.loading}</p>}
            {slots && slots.length === 0 && <p className="mt-3 text-ink-2">{t.noSlots}</p>}
            {slots && slots.length > 0 && (
              <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
                {slots.map((s) => {
                  const full = s.remaining <= 0;
                  const selected = s.slot_start === slot;
                  return (
                    <button
                      key={s.slot_start}
                      type="button"
                      disabled={full}
                      aria-pressed={selected}
                      onClick={() => setSlot(s.slot_start)}
                      className={`flex h-12 flex-col items-center justify-center rounded-xl border text-[0.95rem] transition-colors duration-200 disabled:cursor-not-allowed disabled:border-dashed disabled:bg-surface-2 disabled:text-ink-2 ${
                        selected ? "border-accent bg-accent text-white" : "border-line bg-white hover:border-accent"
                      }`}
                    >
                      <span dir="ltr">{formatTime(s.slot_start, lang)}</span>
                      {full && <span className="text-[0.7rem] leading-none">{t.full}</span>}
                    </button>
                  );
                })}
              </div>
            )}
            {fieldErrors.time && (
              <p id="ob-time-err" role="alert" className="mt-2 text-sm text-red-700">
                {fieldErrors.time}
              </p>
            )}
          </fieldset>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-4 border-t border-line pt-6">
            <PrimaryButton type="button" onClick={onContinue}>
              {t.continue}
            </PrimaryButton>
            <p className="text-sm text-ink-2">
              {t.whatsappAlt}{" "}
              <a
                href={whatsappLink(whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 font-medium text-accent hover:underline"
              >
                <WhatsAppIcon className="size-4" />
                {t.whatsappAltLink}
              </a>
            </p>
          </div>
        </div>
      )}

      {step === "login" && (
        <div className="max-w-md">
          <PhoneLogin t={login} onDone={() => goTo("details")} />
          <button type="button" onClick={() => goTo("pick")} className="mt-6 min-h-11 text-sm text-ink-2 hover:text-ink">
            ← {t.back}
          </button>
        </div>
      )}

      {step === "details" && (
        <form onSubmit={onSubmit} noValidate className="space-y-5" key={profile ? "with-profile" : "empty"}>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="ob-name" label={t.name} error={fieldErrors.name}>
              {(aria) => (
                <input
                  {...aria}
                  name="name"
                  autoComplete="name"
                  defaultValue={profile?.full_name ?? ""}
                  className={`${inputClass(!!fieldErrors.name)} h-12`}
                />
              )}
            </Field>
            <Field id="ob-car" label={t.car} hint={t.carHint} error={fieldErrors.car}>
              {(aria) => <input {...aria} name="car" className={`${inputClass(!!fieldErrors.car)} h-12`} />}
            </Field>
            <Field id="ob-email" label={t.email} optional={t.optional} hint={t.emailHint} error={fieldErrors.email}>
              {(aria) => (
                <input
                  {...aria}
                  name="email"
                  type="email"
                  autoComplete="email"
                  dir="ltr"
                  defaultValue={profile?.email ?? ""}
                  className={`${inputClass(!!fieldErrors.email)} font-latin h-12 text-start rtl:text-end`}
                />
              )}
            </Field>
            <Field id="ob-notes" label={t.notes} optional={t.optional} hint={t.notesHint}>
              {(aria) => <textarea {...aria} name="notes" rows={2} maxLength={500} className={`${inputClass()} resize-y py-3`} />}
            </Field>
          </div>

          <div>
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                name="agree"
                aria-invalid={fieldErrors.agree ? true : undefined}
                aria-describedby={fieldErrors.agree ? "ob-agree-err" : undefined}
                className="mt-1 size-5 shrink-0 accent-[var(--accent)]"
              />
              <span className="text-ink-2">
                {t.agreeA}{" "}
                <Link href={`/${lang}/terms`} target="_blank" className="font-medium text-accent underline underline-offset-2">
                  {t.terms}
                </Link>{" "}
                {t.agreeB}{" "}
                <Link href={`/${lang}/privacy`} target="_blank" className="font-medium text-accent underline underline-offset-2">
                  {t.privacy}
                </Link>
              </span>
            </label>
            {fieldErrors.agree && (
              <p id="ob-agree-err" role="alert" className="mt-1.5 text-sm text-red-700">
                {fieldErrors.agree}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 border-t border-line pt-6">
            <PrimaryButton busy={busy} busyLabel={t.confirming}>
              {t.confirm}
            </PrimaryButton>
            <button type="button" onClick={() => goTo("pick")} className="min-h-11 text-sm text-ink-2 hover:text-ink">
              ← {t.back}
            </button>
          </div>
        </form>
      )}

      {step === "done" && booking && (
        <div className="text-center sm:text-start">
          <span className="inline-flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
            <CalendarCheck2 className="size-7" aria-hidden="true" />
          </span>
          <h2 className="mt-5 text-3xl font-light tracking-tight">{t.successTitle}</h2>
          <dl className="mt-6 grid gap-3 rounded-2xl bg-surface-2 p-5 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-ink-2">{t.successRef}</dt>
              <dd className="font-latin text-2xl font-medium tracking-wider">{booking.ref}</dd>
            </div>
            <div>
              <dt className="text-sm text-ink-2">{t.selected}</dt>
              <dd className="text-lg">{formatDateTime(booking.slot_start, lang)}</dd>
            </div>
          </dl>
          <p className="mt-5 text-ink-2">{t.successBody}</p>
          <p className="mt-2 text-ink-2">{t.smsNote}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3 sm:justify-start">
            <Link
              href={`/${lang}/account`}
              className="inline-flex h-12 items-center rounded-full bg-ink px-6 font-medium text-white transition-colors hover:bg-accent"
            >
              {t.viewBookings}
            </Link>
            <button
              type="button"
              onClick={() => {
                setBooking(null);
                setSlot(null);
                setService("");
                if (day) loadSlots(day);
                goTo("pick");
              }}
              className="inline-flex h-12 items-center rounded-full border border-line px-6 font-medium hover:border-ink"
            >
              {t.bookAnother}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
