/** Shared types and helpers for online booking (mirrors supabase/migrations). */

export const WORKSHOP_TZ = "Asia/Karachi";

export type BookingStatus = "pending_payment" | "confirmed" | "completed" | "cancelled" | "no_show";

export type Booking = {
  id: string;
  ref: string;
  user_id: string | null;
  customer_name: string;
  customer_phone: string | null;
  customer_email: string | null;
  car: string;
  service: string;
  notes: string | null;
  slot_start: string;
  status: BookingStatus;
  deposit_amount: number;
  payment_status: "not_required" | "unpaid" | "paid" | "refunded";
  hold_expires_at: string | null;
  admin_note: string | null;
  created_at: string;
};

export type Settings = {
  open_time: string;
  close_time: string;
  slot_minutes: number;
  cars_per_slot: number;
  booking_days_ahead: number;
  min_notice_minutes: number;
  deposit_enabled: boolean;
  deposit_amount: number;
  hold_minutes: number;
};

export type Slot = { slot_start: string; remaining: number };

export type BlockedDay = { day: string; reason: string | null };

/** Today's date in the workshop's time zone, as YYYY-MM-DD. */
export function workshopToday(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: WORKSHOP_TZ }).format(now);
}

/** Adds days to a YYYY-MM-DD date string. */
export function addDays(day: string, n: number) {
  const [y, m, d] = day.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + n));
  return date.toISOString().slice(0, 10);
}

const localeTag = (lang: string) => (lang === "ur" ? "ur-PK" : "en-PK");

/** Formats a YYYY-MM-DD day, e.g. "Wed 10 Dec". */
export function formatDay(day: string, lang: string, opts: Intl.DateTimeFormatOptions = {}) {
  const [y, m, d] = day.split("-").map(Number);
  return new Intl.DateTimeFormat(localeTag(lang), {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
    ...opts,
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

export function formatTime(iso: string, lang: string) {
  return new Intl.DateTimeFormat(localeTag(lang), {
    timeZone: WORKSHOP_TZ,
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function formatDateTime(iso: string, lang: string) {
  return new Intl.DateTimeFormat(localeTag(lang), {
    timeZone: WORKSHOP_TZ,
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

/** The workshop-local day (YYYY-MM-DD) a timestamp falls on. */
export function workshopDayOf(iso: string) {
  return workshopToday(new Date(iso));
}

/**
 * Turns what a Pakistani customer types ("0311 1797161", "+92 311-1797161", "3111797161")
 * into E.164 ("+923111797161"). Returns null if it isn't a valid mobile number.
 */
export function normalizePkMobile(input: string) {
  let digits = input.replace(/\D/g, "");
  if (digits.startsWith("0092")) digits = digits.slice(4);
  else if (digits.startsWith("92")) digits = digits.slice(2);
  else if (digits.startsWith("0")) digits = digits.slice(1);
  return /^3\d{9}$/.test(digits) ? `+92${digits}` : null;
}

/** Display form of a stored phone ("923111797161" → "0311 1797161"). */
export function displayPhone(phone: string | null) {
  if (!phone) return "";
  const d = phone.replace(/\D/g, "");
  if (d.startsWith("92") && d.length === 12) return `0${d.slice(2, 5)} ${d.slice(5)}`;
  return phone;
}

/** Maps database error codes raised by the booking functions to dictionary keys. */
export function bookingErrorKey(message: string | undefined) {
  const known = ["slot_full", "slot_unavailable", "too_many_bookings", "invalid_details", "not_signed_in", "cannot_cancel"] as const;
  return known.find((k) => message?.includes(k)) ?? "generic";
}
