-- One outbox for every SMS and email the system sends (login codes, booking confirmations,
-- owner alerts). Rows are queued here; delivery through a Pakistani SMS gateway and an
-- email service is added once those accounts exist (credentials will live in Supabase Vault).
-- The private schema is not exposed through the API.

drop function if exists public.send_sms_hook(jsonb);
drop table if exists private.sms_outbox;

create table private.outbox (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('otp', 'notification')),
  channel text not null check (channel in ('sms', 'email')),
  to_addr text not null,
  subject text,
  body text not null,
  status text not null default 'queued' check (status in ('queued', 'sent', 'failed')),
  provider_response text,
  booking_id uuid,
  created_at timestamptz not null default now()
);
create index outbox_status_idx on private.outbox (status, created_at);
alter table private.outbox enable row level security; -- no policies: only definer functions touch it

-- Queue one message. Login codes are removed after a day, everything else after 60 days.
create or replace function private.queue_message(
  p_kind text, p_channel text, p_to text, p_subject text, p_body text, p_booking_id uuid default null
)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if p_to is null or p_to = '' then
    return;
  end if;
  delete from private.outbox
   where (kind = 'otp' and created_at < now() - interval '1 day')
      or created_at < now() - interval '60 days';
  insert into private.outbox (kind, channel, to_addr, subject, body, booking_id)
  values (p_kind, p_channel, p_to, p_subject, p_body, p_booking_id);
end $$;

-- Supabase Auth "Send SMS" hook (configured in Authentication → Hooks).
create or replace function public.send_sms_hook(event jsonb)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
begin
  perform private.queue_message(
    'otp', 'sms', event -> 'user' ->> 'phone', null,
    'Auto Repair Shop: your login code is ' || (event -> 'sms' ->> 'otp') || '. Do not share it with anyone.'
  );
  return '{}'::jsonb;
end $$;
grant execute on function public.send_sms_hook(jsonb) to supabase_auth_admin;
revoke execute on function public.send_sms_hook(jsonb) from public, anon, authenticated;

-- Booking messages: customer gets SMS (+ email if given); every admin phone gets an alert.
create or replace function private.on_booking_change()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_when text := to_char(new.slot_start at time zone 'Asia/Karachi', 'Dy DD Mon YYYY, HH12:MI AM');
  v_admin record;
  v_customer text;
  v_owner text;
begin
  if tg_op = 'INSERT' and new.status = 'confirmed' then
    v_customer := 'Auto Repair Shop: booking ' || new.ref || ' confirmed for ' || v_when
      || '. Sector E-9, Phase 7, Hayatabad. Call/WhatsApp 0311 1797161 to change.';
    v_owner := 'New booking ' || new.ref || ': ' || new.customer_name || ', ' || new.car
      || ', ' || new.service || ', ' || v_when || '. Phone ' || coalesce(new.customer_phone, '-');
  elsif tg_op = 'UPDATE' and new.status = 'cancelled' and old.status is distinct from 'cancelled' then
    v_customer := 'Auto Repair Shop: booking ' || new.ref || ' for ' || v_when || ' has been cancelled.';
    v_owner := 'Cancelled: booking ' || new.ref || ' (' || new.customer_name || ', ' || v_when || ').';
  elsif tg_op = 'UPDATE' and new.status = 'confirmed' and old.status = 'pending_payment' then
    v_customer := 'Auto Repair Shop: deposit received. Booking ' || new.ref || ' confirmed for ' || v_when || '.';
    v_owner := 'Deposit paid, booking ' || new.ref || ': ' || new.customer_name || ', ' || v_when || '.';
  else
    return new;
  end if;

  perform private.queue_message('notification', 'sms', new.customer_phone, null, v_customer, new.id);
  perform private.queue_message('notification', 'email', new.customer_email,
    'Auto Repair Shop booking ' || new.ref, v_customer, new.id);
  for v_admin in select phone from public.admins where phone is not null loop
    perform private.queue_message('notification', 'sms', v_admin.phone, null, v_owner, new.id);
  end loop;
  return new;
end $$;

create trigger bookings_notify
  after insert or update of status on public.bookings
  for each row execute function private.on_booking_change();
