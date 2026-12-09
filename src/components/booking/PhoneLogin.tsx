"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { AuthError } from "@supabase/supabase-js";
import { displayPhone, normalizePkMobile } from "@/lib/booking";
import { getSupabase } from "@/lib/supabase/client";
import type { Dictionary } from "@/dictionaries/en";
import { around, fill } from "./useSession";
import { Field, PrimaryButton, inputClass } from "./ui";

const RESEND_SECONDS = 60;

function isRateLimit(error: AuthError) {
  return error.status === 429 || /rate limit/i.test(error.message);
}

/** Two-step phone login: mobile number → 6-digit SMS code. Calls onDone once signed in. */
export function PhoneLogin({ t, onDone }: { t: Dictionary["login"]; onDone?: () => void }) {
  const [phone, setPhone] = useState<string | null>(null); // E.164 once a code was sent
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0);
  const codeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (wait <= 0) return;
    const id = setInterval(() => setWait((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [wait]);

  async function send(target: string) {
    setBusy(true);
    setError("");
    const { error: err } = await getSupabase().auth.signInWithOtp({ phone: target });
    setBusy(false);
    if (err) {
      setError(isRateLimit(err) ? t.rateLimit : t.phoneError);
      return false;
    }
    setPhone(target);
    setWait(RESEND_SECONDS);
    requestAnimationFrame(() => codeRef.current?.focus());
    return true;
  }

  async function onPhone(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const raw = String(new FormData(e.currentTarget).get("phone") ?? "");
    const target = normalizePkMobile(raw);
    if (!target) {
      setError(t.phoneError);
      return;
    }
    await send(target);
  }

  async function onCode(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!phone) return;
    const token = String(new FormData(e.currentTarget).get("code") ?? "").replace(/\D/g, "");
    if (token.length !== 6) {
      setError(t.codeError);
      return;
    }
    setBusy(true);
    setError("");
    const { error: err } = await getSupabase().auth.verifyOtp({ phone, token, type: "sms" });
    setBusy(false);
    if (err) {
      setError(isRateLimit(err) ? t.rateLimit : t.codeError);
      return;
    }
    onDone?.();
  }

  if (!phone) {
    return (
      <form onSubmit={onPhone} noValidate className="space-y-5">
        <div>
          <h2 className="text-2xl font-medium tracking-tight">{t.title}</h2>
          <p className="mt-2 text-ink-2">{t.intro}</p>
        </div>
        <Field id="login-phone" label={t.phone} hint={t.phoneHint} error={error}>
          {(aria) => (
            <input
              {...aria}
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              dir="ltr"
              placeholder="03XX XXXXXXX"
              className={`${inputClass(!!error)} font-latin h-12 text-start rtl:text-end`}
            />
          )}
        </Field>
        <PrimaryButton busy={busy} busyLabel={t.sending}>
          {t.send}
        </PrimaryButton>
      </form>
    );
  }

  return (
    <form onSubmit={onCode} noValidate className="space-y-5">
      <div>
        <h2 className="text-2xl font-medium tracking-tight">{t.title}</h2>
        <p className="mt-2 text-ink-2">
          {around(t.codeSent, "phone")[0]}
          <span dir="ltr" className="font-latin font-medium text-ink">
            {displayPhone(phone)}
          </span>
          {around(t.codeSent, "phone")[1]}
        </p>
      </div>
      <Field id="login-code" label={t.code} error={error}>
        {(aria) => (
          <input
            {...aria}
            ref={codeRef}
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            dir="ltr"
            className={`${inputClass(!!error)} font-latin h-14 text-center text-2xl tracking-[0.5em]`}
          />
        )}
      </Field>
      <PrimaryButton busy={busy} busyLabel={t.verifying}>
        {t.verify}
      </PrimaryButton>
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <button
          type="button"
          onClick={() => {
            setPhone(null);
            setError("");
          }}
          className="min-h-11 text-ink-2 underline-offset-4 hover:text-ink hover:underline"
        >
          {t.changeNumber}
        </button>
        <button
          type="button"
          disabled={wait > 0 || busy}
          onClick={() => send(phone)}
          className="min-h-11 font-medium text-accent underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:text-ink-2 disabled:no-underline"
        >
          {wait > 0 ? fill(t.resendIn, { s: wait }) : t.resend}
        </button>
      </div>
    </form>
  );
}
