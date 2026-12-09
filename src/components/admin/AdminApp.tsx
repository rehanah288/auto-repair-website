"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { CalendarOff, CalendarDays, ChevronLeft, ChevronRight, LogOut, MessageCircle, Phone, Settings2 } from "lucide-react";
import {
  addDays,
  displayPhone,
  formatDay,
  formatTime,
  workshopDayOf,
  workshopToday,
  type BlockedDay,
  type Booking,
  type BookingStatus,
  type Settings,
} from "@/lib/booking";
import { getSupabase } from "@/lib/supabase/client";
import type { Dictionary } from "@/dictionaries/en";
import { PhoneLogin } from "../booking/PhoneLogin";
import { useSession } from "../booking/useSession";
import { Field, PrimaryButton, StatusBadge, inputClass } from "../booking/ui";

const STATUS_LABEL: Record<BookingStatus, string> = {
  pending_payment: "Awaiting deposit",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
  no_show: "No-show",
};

type Tab = "bookings" | "closed" | "settings";

/** Start of a workshop-local day as an ISO timestamp (Pakistan is UTC+5 all year). */
const dayStart = (day: string) => `${day}T00:00:00+05:00`;

export function AdminApp({ lang, login }: { lang: string; login: Dictionary["login"] }) {
  const { session, loading } = useSession();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    if (!session) return;
    getSupabase()
      .rpc("is_admin")
      .then(({ data }) => setIsAdmin(Boolean(data)));
  }, [session]);

  if (loading || (session && isAdmin === null)) return <p className="text-ink-2">Loading…</p>;
  if (!session) return <AdminLogin lang={lang} login={login} />;

  if (!isAdmin) {
    return (
      <div className="max-w-md space-y-4">
        <h2 className="text-2xl font-medium">Not an admin account</h2>
        <p className="text-ink-2">
          You are signed in, but this account isn&apos;t allowed to open the admin page.
        </p>
        <SignOut />
      </div>
    );
  }
  return <Dashboard lang={lang} who={displayPhone(session.user.phone ?? "") || session.user.email || ""} />;
}

function SignOut() {
  return (
    <button
      type="button"
      onClick={() => getSupabase().auth.signOut()}
      className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-ink-2 hover:text-ink"
    >
      <LogOut className="size-4" aria-hidden="true" />
      Sign out
    </button>
  );
}

function AdminLogin({ lang, login }: { lang: string; login: Dictionary["login"] }) {
  const [mode, setMode] = useState<"email" | "phone">("email");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onEmail(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setError("Enter a valid email address.");
      return;
    }
    setBusy(true);
    setError("");
    const { error: err } = await getSupabase().auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/${lang}/admin` },
    });
    setBusy(false);
    if (err) {
      setError(/rate limit/i.test(err.message) ? "Too many emails sent. Please wait an hour and try again." : err.message);
      return;
    }
    setSent(true);
  }

  return (
    <div className="max-w-md">
      <div className="mb-6 inline-flex rounded-full bg-surface-2 p-1" role="tablist" aria-label="Sign-in method">
        {(["email", "phone"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => setMode(m)}
            className={`h-10 rounded-full px-5 text-sm font-medium ${mode === m ? "bg-white shadow-sm" : "text-ink-2"}`}
          >
            {m === "email" ? "Email link" : "Phone code"}
          </button>
        ))}
      </div>

      {mode === "phone" ? (
        <PhoneLogin t={login} />
      ) : sent ? (
        <div className="space-y-3">
          <h2 className="text-2xl font-medium">Check your email</h2>
          <p className="text-ink-2">
            We sent a sign-in link. Open it on this device and you&apos;ll come straight back to the admin page.
          </p>
          <button type="button" onClick={() => setSent(false)} className="min-h-11 text-sm text-accent hover:underline">
            Use a different email
          </button>
        </div>
      ) : (
        <form onSubmit={onEmail} noValidate className="space-y-5">
          <div>
            <h2 className="text-2xl font-medium tracking-tight">Admin sign-in</h2>
            <p className="mt-2 text-ink-2">Enter the admin email and we&apos;ll send you a sign-in link.</p>
          </div>
          <Field id="admin-email" label="Email" error={error}>
            {(aria) => (
              <input {...aria} name="email" type="email" autoComplete="email" dir="ltr" className={`${inputClass(!!error)} h-12`} />
            )}
          </Field>
          <PrimaryButton busy={busy} busyLabel="Sending…">
            Send sign-in link
          </PrimaryButton>
        </form>
      )}
    </div>
  );
}

function Dashboard({ lang, who }: { lang: string; who: string }) {
  const [tab, setTab] = useState<Tab>("bookings");
  const tabs: { id: Tab; label: string; icon: typeof CalendarDays }[] = [
    { id: "bookings", label: "Bookings", icon: CalendarDays },
    { id: "closed", label: "Closed days", icon: CalendarOff },
    { id: "settings", label: "Settings", icon: Settings2 },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap gap-1 rounded-full bg-surface-2 p-1" role="tablist" aria-label="Admin sections">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium ${
                tab === id ? "bg-white shadow-sm" : "text-ink-2 hover:text-ink"
              }`}
            >
              <Icon className="size-4" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-4 text-sm text-ink-2">
          <span dir="ltr" className="font-latin">
            {who}
          </span>
          <SignOut />
        </div>
      </div>

      <div className="mt-8">
        {tab === "bookings" && <BookingsTab lang={lang} />}
        {tab === "closed" && <ClosedDaysTab lang={lang} />}
        {tab === "settings" && <SettingsTab />}
      </div>
    </div>
  );
}

function BookingsTab({ lang }: { lang: string }) {
  const [today, setToday] = useState<string | null>(null);
  const [day, setDay] = useState<string | null>(null);
  const [rows, setRows] = useState<Booking[] | null>(null);
  const [week, setWeek] = useState<Record<string, number>>({});
  const [error, setError] = useState("");

  const load = useCallback((d: string) => {
    setRows(null);
    getSupabase()
      .from("bookings")
      .select("*")
      .gte("slot_start", dayStart(d))
      .lt("slot_start", dayStart(addDays(d, 1)))
      .order("slot_start")
      .then(({ data, error: err }) => {
        if (err) setError(err.message);
        setRows((data ?? []) as Booking[]);
      });
  }, []);

  const loadWeek = useCallback((from: string) => {
    getSupabase()
      .from("bookings")
      .select("slot_start, status")
      .gte("slot_start", dayStart(from))
      .lt("slot_start", dayStart(addDays(from, 7)))
      .in("status", ["confirmed", "pending_payment", "completed"])
      .then(({ data }) => {
        const counts: Record<string, number> = {};
        for (const b of (data ?? []) as Pick<Booking, "slot_start">[]) {
          const d = workshopDayOf(b.slot_start);
          counts[d] = (counts[d] ?? 0) + 1;
        }
        setWeek(counts);
      });
  }, []);

  const selectDay = (d: string) => {
    setDay(d);
    load(d);
  };

  // Today is read after mount (never during prerender) and kept for the session.
  useEffect(() => {
    Promise.resolve(workshopToday()).then((d) => {
      setToday(d);
      setDay(d);
      load(d);
      loadWeek(d);
    });
  }, [load, loadWeek]);

  async function update(id: string, patch: Partial<Pick<Booking, "status" | "admin_note">>) {
    const { error: err } = await getSupabase().from("bookings").update(patch).eq("id", id);
    if (err) {
      setError(err.message);
      return;
    }
    setError("");
    if (day) load(day);
    if (today) loadWeek(today);
  }

  if (!today || !day) return <p className="text-ink-2">Loading…</p>;

  return (
    <div className="space-y-6">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {Array.from({ length: 7 }, (_, i) => addDays(today, i)).map((d) => (
          <button
            key={d}
            type="button"
            aria-pressed={d === day}
            onClick={() => selectDay(d)}
            className={`flex min-w-24 shrink-0 flex-col rounded-2xl border px-4 py-2.5 text-start ${
              d === day ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-ink"
            }`}
          >
            <span className="text-sm">{d === today ? "Today" : formatDay(d, lang)}</span>
            <span className={`text-xs ${d === day ? "text-white/70" : "text-ink-2"}`}>{week[d] ?? 0} booked</span>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" aria-label="Previous day" onClick={() => selectDay(addDays(day, -1))} className="flex size-11 items-center justify-center rounded-full border border-line hover:border-ink">
          <ChevronLeft className="size-5" aria-hidden="true" />
        </button>
        <h2 className="text-xl font-medium">{formatDay(day, lang, { weekday: "long", month: "long", year: "numeric" })}</h2>
        <button type="button" aria-label="Next day" onClick={() => selectDay(addDays(day, 1))} className="flex size-11 items-center justify-center rounded-full border border-line hover:border-ink">
          <ChevronRight className="size-5" aria-hidden="true" />
        </button>
        <label className="ms-auto flex items-center gap-2 text-sm text-ink-2">
          Go to date
          <input
            type="date"
            value={day}
            onChange={(e) => e.target.value && selectDay(e.target.value)}
            className="h-10 rounded-xl border border-line bg-white px-3 text-ink"
          />
        </label>
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800">
          {error}
        </p>
      )}

      {rows === null ? (
        <p className="text-ink-2">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line p-8 text-center text-ink-2">No bookings on this day.</p>
      ) : (
        <ul className="space-y-3">
          {rows.map((b) => (
            <BookingRow key={b.id} b={b} lang={lang} onUpdate={update} />
          ))}
        </ul>
      )}
    </div>
  );
}

function BookingRow({
  b,
  lang,
  onUpdate,
}: {
  b: Booking;
  lang: string;
  onUpdate: (id: string, patch: Partial<Pick<Booking, "status" | "admin_note">>) => void;
}) {
  const [note, setNote] = useState(b.admin_note ?? "");
  const phone = b.customer_phone ? displayPhone(b.customer_phone) : "";
  const actions: { status: BookingStatus; label: string }[] = [
    { status: "completed", label: "Mark done" },
    { status: "no_show", label: "No-show" },
    { status: "cancelled", label: "Cancel" },
    { status: "confirmed", label: "Set confirmed" },
  ];
  const inactive = b.status === "cancelled" || b.status === "no_show";

  return (
    <li className={`rounded-2xl border border-line/80 bg-surface p-5 ${inactive ? "opacity-70" : ""}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-baseline gap-4">
          <span className="font-latin text-2xl font-medium" dir="ltr">
            {formatTime(b.slot_start, lang)}
          </span>
          <span>
            <span className="block text-lg font-medium">{b.customer_name}</span>
            <span className="text-sm text-ink-2">
              {b.car} · {b.service}
            </span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-latin text-sm tracking-wider text-ink-2">{b.ref}</span>
          <StatusBadge status={b.status} label={STATUS_LABEL[b.status]} />
        </div>
      </div>

      {b.notes && <p className="mt-3 rounded-xl bg-surface-2 px-4 py-2.5 text-[0.95rem]">“{b.notes}”</p>}

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        {phone && (
          <>
            <a href={`tel:+${b.customer_phone}`} className="inline-flex min-h-10 items-center gap-1.5 font-medium text-accent hover:underline" dir="ltr">
              <Phone className="size-4" aria-hidden="true" />
              {phone}
            </a>
            <a
              href={`https://wa.me/${b.customer_phone}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-1.5 font-medium text-[#1f8f4e] hover:underline"
            >
              <MessageCircle className="size-4" aria-hidden="true" />
              WhatsApp
            </a>
          </>
        )}
        {b.customer_email && (
          <a href={`mailto:${b.customer_email}`} className="min-h-10 content-center text-ink-2 hover:text-ink" dir="ltr">
            {b.customer_email}
          </a>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
        {actions
          .filter((a) => a.status !== b.status)
          .map((a) => (
            <button
              key={a.status}
              type="button"
              onClick={() => onUpdate(b.id, { status: a.status })}
              className={`inline-flex h-10 items-center rounded-full border px-4 text-sm font-medium transition-colors ${
                a.status === "cancelled" ? "border-red-200 text-red-700 hover:bg-red-50" : "border-line hover:border-ink"
              }`}
            >
              {a.label}
            </button>
          ))}
        <form
          className="flex min-w-60 flex-1 gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            onUpdate(b.id, { admin_note: note.trim() || null });
          }}
        >
          <label className="sr-only" htmlFor={`note-${b.id}`}>
            Private note
          </label>
          <input
            id={`note-${b.id}`}
            value={note}
            maxLength={500}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Private note (only you see this)"
            className="h-10 flex-1 rounded-full border border-line bg-white px-4 text-sm"
          />
          <button type="submit" className="h-10 rounded-full bg-ink px-4 text-sm font-medium text-white hover:bg-accent">
            Save
          </button>
        </form>
      </div>
    </li>
  );
}

function ClosedDaysTab({ lang }: { lang: string }) {
  const [rows, setRows] = useState<BlockedDay[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    getSupabase()
      .from("blocked_days")
      .select("day, reason")
      .gte("day", workshopToday())
      .order("day")
      .then(({ data }) => setRows((data ?? []) as BlockedDay[]));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const day = String(data.get("day") ?? "");
    const reason = String(data.get("reason") ?? "").trim();
    if (!day) {
      setError("Choose a date.");
      return;
    }
    const { error: err } = await getSupabase().from("blocked_days").insert({ day, reason: reason || null });
    if (err) {
      setError(err.code === "23505" ? "That day is already closed." : err.message);
      return;
    }
    setError("");
    form.reset();
    load();
  }

  async function remove(day: string) {
    await getSupabase().from("blocked_days").delete().eq("day", day);
    load();
  }

  return (
    <div className="max-w-2xl space-y-8">
      <form onSubmit={add} noValidate className="grid gap-4 rounded-2xl bg-surface p-5 sm:grid-cols-[auto_1fr_auto] sm:items-end">
        <label className="block">
          <span className="text-sm font-medium">Date</span>
          <input name="day" type="date" className={`${inputClass(!!error)} h-11`} />
        </label>
        <label className="block">
          <span className="text-sm font-medium">Reason (optional)</span>
          <input name="reason" maxLength={120} placeholder="e.g. Eid holiday" className={`${inputClass()} h-11`} />
        </label>
        <button type="submit" className="h-11 rounded-full bg-ink px-5 font-medium text-white hover:bg-accent">
          Close this day
        </button>
        {error && (
          <p role="alert" className="text-sm text-red-700 sm:col-span-3">
            {error}
          </p>
        )}
      </form>
      <p className="text-sm text-ink-2">Customers can&apos;t book on closed days. Existing bookings on that day are not cancelled automatically.</p>

      {rows === null ? (
        <p className="text-ink-2">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="text-ink-2">No upcoming closed days.</p>
      ) : (
        <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
          {rows.map((r) => (
            <li key={r.day} className="flex items-center justify-between gap-4 px-5 py-3">
              <span>
                <span className="font-medium">{formatDay(r.day, lang, { year: "numeric" })}</span>
                {r.reason && <span className="ms-3 text-ink-2">{r.reason}</span>}
              </span>
              <button type="button" onClick={() => remove(r.day)} className="min-h-10 text-sm font-medium text-red-700 hover:underline">
                Re-open
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function SettingsTab() {
  const [s, setS] = useState<Settings | null>(null);
  const [saved, setSaved] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getSupabase()
      .from("settings")
      .select("*")
      .single()
      .then(({ data }) => setS(data as Settings));
  }, []);

  if (!s) return <p className="text-ink-2">Loading…</p>;

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const num = (k: string) => Number(d.get(k));
    const patch = {
      open_time: String(d.get("open_time")),
      close_time: String(d.get("close_time")),
      slot_minutes: num("slot_minutes"),
      cars_per_slot: num("cars_per_slot"),
      booking_days_ahead: num("booking_days_ahead"),
      min_notice_minutes: num("min_notice_minutes"),
      deposit_amount: num("deposit_amount"),
    };
    if (patch.open_time >= patch.close_time) {
      setError("Closing time must be after opening time.");
      return;
    }
    setBusy(true);
    const { error: err } = await getSupabase().from("settings").update(patch).eq("id", true);
    setBusy(false);
    if (err) {
      setError(err.message);
      setSaved("");
      return;
    }
    setError("");
    setSaved("Saved. New bookings use these settings straight away.");
  }

  const box = `${inputClass()} h-11`;
  return (
    <form onSubmit={save} className="max-w-2xl space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="font-medium">Opening time</span>
          <input name="open_time" type="time" defaultValue={s.open_time.slice(0, 5)} className={box} />
        </label>
        <label className="block">
          <span className="font-medium">Closing time</span>
          <input name="close_time" type="time" defaultValue={s.close_time.slice(0, 5)} className={box} />
        </label>
        <label className="block">
          <span className="font-medium">Slot length</span>
          <select name="slot_minutes" defaultValue={s.slot_minutes} className={box}>
            {[30, 45, 60, 90, 120].map((m) => (
              <option key={m} value={m}>
                {m} minutes
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="font-medium">Cars per slot</span>
          <input name="cars_per_slot" type="number" min={1} max={20} defaultValue={s.cars_per_slot} className={box} />
          <span className="mt-1 block text-sm text-ink-2">How many cars you can take at the same time.</span>
        </label>
        <label className="block">
          <span className="font-medium">Book up to (days ahead)</span>
          <input name="booking_days_ahead" type="number" min={1} max={180} defaultValue={s.booking_days_ahead} className={box} />
        </label>
        <label className="block">
          <span className="font-medium">Minimum notice (minutes)</span>
          <input name="min_notice_minutes" type="number" min={0} max={2880} step={15} defaultValue={s.min_notice_minutes} className={box} />
          <span className="mt-1 block text-sm text-ink-2">Stops last-minute bookings, e.g. 60 = at least 1 hour ahead.</span>
        </label>
      </div>

      <fieldset className="rounded-2xl border border-line p-5">
        <legend className="px-2 font-medium">Booking deposit (Easypaisa)</legend>
        <label className="block max-w-xs">
          <span className="text-sm font-medium">Deposit amount (Rs)</span>
          <input name="deposit_amount" type="number" min={0} max={100000} step={50} defaultValue={s.deposit_amount} className={box} />
        </label>
        <p className="mt-3 text-sm text-ink-2">
          Deposits are <strong>{s.deposit_enabled ? "on" : "off"}</strong>. They switch on once your Easypaisa merchant account is
          connected; until then bookings are confirmed without payment.
        </p>
      </fieldset>

      {error && (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      )}
      {saved && (
        <p role="status" className="text-emerald-800">
          {saved}
        </p>
      )}
      <PrimaryButton busy={busy} busyLabel="Saving…">
        Save settings
      </PrimaryButton>
    </form>
  );
}
