"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Car, Clock, LogOut, Wrench } from "lucide-react";
import { bookingErrorKey, displayPhone, formatDateTime, type Booking } from "@/lib/booking";
import { getSupabase } from "@/lib/supabase/client";
import type { Dictionary } from "@/dictionaries/en";
import { PhoneLogin } from "./PhoneLogin";
import { around, useSession } from "./useSession";
import { StatusBadge } from "./ui";

export function AccountView({
  lang,
  t,
  login,
  errors,
}: {
  lang: string;
  t: Dictionary["account"];
  login: Dictionary["login"];
  errors: Dictionary["online"]["errors"];
}) {
  const { session, loading } = useSession();
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const load = useCallback((userId: string) => {
    getSupabase()
      .from("bookings")
      .select("*")
      .eq("user_id", userId)
      .order("slot_start", { ascending: false })
      .then(({ data }) => setBookings((data ?? []) as Booking[]));
  }, []);

  useEffect(() => {
    if (session) load(session.user.id);
  }, [session, load]);

  async function cancel(id: string) {
    const { error } = await getSupabase().rpc("cancel_my_booking", { p_id: id });
    setConfirming(null);
    if (error) {
      setMessage(errors[bookingErrorKey(error.message)]);
      return;
    }
    setMessage("");
    if (session) load(session.user.id);
  }

  if (loading) return <p className="text-ink-2">{t.loading}</p>;
  if (!session) {
    return (
      <div className="max-w-md">
        <PhoneLogin t={login} />
      </div>
    );
  }

  // eslint-disable-next-line react-hooks/purity -- comparing against "now" is the point; re-evaluated on every render.
  const now = Date.now();
  const isUpcoming = (b: Booking) =>
    new Date(b.slot_start).getTime() > now && (b.status === "confirmed" || b.status === "pending_payment");
  const upcoming = (bookings ?? []).filter(isUpcoming).reverse();
  const past = (bookings ?? []).filter((b) => !isUpcoming(b));

  const card = (b: Booking, canCancel: boolean) => (
    <li key={b.id} className="rounded-2xl border border-line/80 bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 text-lg font-medium">
            <Clock className="size-4 text-accent" aria-hidden="true" />
            {formatDateTime(b.slot_start, lang)}
          </p>
          <p className="mt-1 text-sm text-ink-2">
            {t.ref} <span className="font-latin font-medium tracking-wider text-ink">{b.ref}</span>
          </p>
        </div>
        <StatusBadge status={b.status} label={t.status[b.status]} />
      </div>
      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-ink-2">
        <span className="inline-flex items-center gap-2">
          <Wrench className="size-4" aria-hidden="true" />
          {b.service}
        </span>
        <span className="inline-flex items-center gap-2">
          <Car className="size-4" aria-hidden="true" />
          {b.car}
        </span>
      </div>
      {canCancel && (
        <div className="mt-5 border-t border-line pt-4">
          {confirming === b.id ? (
            <div className="flex flex-wrap items-center gap-3">
              <span>{t.cancelConfirm}</span>
              <button
                type="button"
                onClick={() => cancel(b.id)}
                className="inline-flex h-10 items-center rounded-full bg-red-700 px-4 text-sm font-medium text-white hover:bg-red-800"
              >
                {t.cancelYes}
              </button>
              <button
                type="button"
                onClick={() => setConfirming(null)}
                className="inline-flex h-10 items-center rounded-full border border-line px-4 text-sm hover:border-ink"
              >
                {t.cancelNo}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(b.id)}
              className="min-h-10 text-sm font-medium text-red-700 hover:underline"
            >
              {t.cancel}
            </button>
          )}
        </div>
      )}
    </li>
  );

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface-2 px-5 py-3">
        <span className="text-ink-2">
          {around(login.signedInAs, "phone")[0]}
          <span dir="ltr" className="font-latin font-medium text-ink">
            {displayPhone(session.user.phone ?? "") || session.user.email}
          </span>
          {around(login.signedInAs, "phone")[1]}
        </span>
        <button
          type="button"
          onClick={() => getSupabase().auth.signOut()}
          className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-ink-2 hover:text-ink"
        >
          <LogOut className="size-4 rtl:-scale-x-100" aria-hidden="true" />
          {login.signOut}
        </button>
      </div>

      {message && (
        <p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800">
          {message}
        </p>
      )}

      {bookings === null ? (
        <p className="mt-8 text-ink-2">{t.loading}</p>
      ) : bookings.length === 0 ? (
        <div className="mt-8">
          <p className="text-ink-2">{t.none}</p>
          <Link
            href={`/${lang}/book`}
            className="mt-5 inline-flex h-12 items-center rounded-full bg-accent px-6 font-medium text-white hover:bg-accent-hover"
          >
            {t.book}
          </Link>
        </div>
      ) : (
        <>
          {upcoming.length > 0 && (
            <section className="mt-10" aria-labelledby="acc-upcoming">
              <h2 id="acc-upcoming" className="text-xl font-medium">
                {t.upcoming}
              </h2>
              <ul className="mt-4 space-y-3">{upcoming.map((b) => card(b, true))}</ul>
            </section>
          )}
          {past.length > 0 && (
            <section className="mt-10" aria-labelledby="acc-past">
              <h2 id="acc-past" className="text-xl font-medium">
                {t.past}
              </h2>
              <ul className="mt-4 space-y-3">{past.map((b) => card(b, false))}</ul>
            </section>
          )}
          <Link
            href={`/${lang}/book`}
            className="mt-10 inline-flex h-12 items-center rounded-full bg-accent px-6 font-medium text-white hover:bg-accent-hover"
          >
            {t.book}
          </Link>
        </>
      )}
    </div>
  );
}
