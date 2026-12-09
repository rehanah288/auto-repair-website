# Backend (Supabase)

Project: `auto-repair-shop` (region ap-south-1, Mumbai). Dashboard: https://supabase.com/dashboard/project/rvumdceunrvzrfqxahav

The migrations in `migrations/` were applied in order through the dashboard SQL editor.
Run any new migration the same way (SQL Editor → paste → Run).

## What lives where

| Piece | Where |
| --- | --- |
| Opening hours, slot length, cars per slot, deposit | `public.settings` (edit on `/en/admin` → Settings) |
| Closed days | `public.blocked_days` (admin → Closed days) |
| Who can open `/en/admin` | `public.admins` (phone without `+`, or email) |
| Bookings and slot rules | `public.bookings`, `create_booking()`, `get_availability()`, `cancel_my_booking()` |
| Every SMS/email (login codes, confirmations, owner alerts) | `private.outbox`, queued by `private.queue_message()` |

Customers can only book or cancel through the functions above; Row Level Security blocks direct writes.

## Auth configuration (dashboard)

- Phone provider on; SMS goes through the **Send SMS hook** → `public.send_sms_hook` (Postgres), not Twilio.
- Admin email sign-in uses Supabase's built-in email (only reaches team-member addresses until custom SMTP is set).
- Site URL `https://peshawar-auto-repair.netlify.app`; redirect URLs: the live site and `http://localhost:3000/**`.

## Still to connect

1. **SMS gateway (Pakistan)**: once an account exists, store its API key in Supabase Vault and add delivery
   (pg_net HTTP call) for queued `sms` rows in `private.outbox`. Then set `NEXT_PUBLIC_ONLINE_BOOKING=on` in Netlify.
2. **Email**: custom SMTP (or an email API) for customer confirmations and admin login emails.
3. **Easypaisa deposits**: needs the merchant kit (Store ID + hash key). Then set `settings.deposit_enabled`.

## Website flag

`NEXT_PUBLIC_ONLINE_BOOKING=on` shows "Book Online" and "My Bookings" to customers. Keep it off until SMS delivery works.
Local development sets it in `.env.local`.
