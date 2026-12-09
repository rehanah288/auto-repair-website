import type { ReactNode } from "react";
import { LoaderCircle } from "lucide-react";
import type { BookingStatus } from "@/lib/booking";

export function inputClass(invalid = false) {
  return `mt-2 block w-full rounded-xl border bg-white px-4 text-base text-ink placeholder:text-ink-2/60 transition-colors duration-200 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25 ${
    invalid ? "border-red-600" : "border-line"
  }`;
}

type Aria = {
  id: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
};

/** Label + hint + error wired to the control through aria attributes. */
export function Field({
  id,
  label,
  hint,
  error,
  optional,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  optional?: string;
  children: (aria: Aria) => ReactNode;
}) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-err`].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label htmlFor={id} className="font-medium">
        {label} {optional && <span className="text-sm font-normal text-ink-2">({optional})</span>}
      </label>
      {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy })}
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-ink-2">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} role="alert" className="mt-1.5 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

export function PrimaryButton({
  children,
  busy,
  busyLabel,
  type = "submit",
  onClick,
  disabled,
}: {
  children: ReactNode;
  busy?: boolean;
  busyLabel?: string;
  type?: "submit" | "button";
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={busy || disabled}
      aria-busy={busy || undefined}
      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-accent px-6 font-medium text-white transition-colors duration-200 hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
    >
      {busy && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
      {busy && busyLabel ? busyLabel : children}
    </button>
  );
}

const statusStyles: Record<BookingStatus, string> = {
  pending_payment: "bg-amber-100 text-amber-900",
  confirmed: "bg-emerald-100 text-emerald-900",
  completed: "bg-surface-2 text-ink",
  cancelled: "bg-red-100 text-red-900",
  no_show: "bg-zinc-200 text-zinc-800",
};

export function StatusBadge({ status, label }: { status: BookingStatus; label: string }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyles[status]}`}>
      {label}
    </span>
  );
}
