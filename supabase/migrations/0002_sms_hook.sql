-- "Send SMS" auth hook: Supabase Auth calls this instead of Twilio for every login code.
-- For now it only records the message in a private outbox (not reachable through the API),
-- so logins can be tested before an SMS company is connected. Once a Pakistani SMS
-- gateway is chosen, this function will also send the message (via pg_net).

create schema if not exists private;

create table private.sms_outbox (
  id bigint generated always as identity primary key,
  phone text not null,
  message text not null,
  created_at timestamptz not null default now()
);

create or replace function public.send_sms_hook(event jsonb)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  v_phone text := event -> 'user' ->> 'phone';
  v_otp text := event -> 'sms' ->> 'otp';
begin
  -- Keep the outbox small: codes are only useful for a few minutes.
  delete from private.sms_outbox where created_at < now() - interval '1 day';

  insert into private.sms_outbox (phone, message)
  values (v_phone, 'Auto Repair Shop: your login code is ' || v_otp || '. It expires in 5 minutes.');

  return '{}'::jsonb;
end $$;

grant usage on schema private to supabase_auth_admin;
grant insert, delete, select on private.sms_outbox to supabase_auth_admin;
grant execute on function public.send_sms_hook(jsonb) to supabase_auth_admin;
revoke execute on function public.send_sms_hook(jsonb) from public, anon, authenticated;
