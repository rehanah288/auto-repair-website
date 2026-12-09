-- Online booking: settings, blocked days, admins, customer profiles and bookings.
-- All times are stored as timestamptz; the workshop works in Asia/Karachi (UTC+5, no DST).
-- Customers never write to tables directly: they book and cancel through the
-- security-definer functions below, which enforce the slot rules in one place.

-- ── Settings (single row) ────────────────────────────────────────────────
create table public.settings (
  id boolean primary key default true check (id),
  open_time time not null default '09:00',
  close_time time not null default '17:00',
  slot_minutes int not null default 60 check (slot_minutes between 15 and 240),
  cars_per_slot int not null default 2 check (cars_per_slot between 1 and 20),
  booking_days_ahead int not null default 30 check (booking_days_ahead between 1 and 180),
  min_notice_minutes int not null default 60 check (min_notice_minutes between 0 and 2880),
  deposit_enabled boolean not null default false,
  deposit_amount int not null default 500 check (deposit_amount between 0 and 100000),
  hold_minutes int not null default 15 check (hold_minutes between 5 and 120),
  updated_at timestamptz not null default now(),
  check (open_time < close_time)
);
insert into public.settings default values;

-- ── Days the workshop is closed (holidays, Eid, etc.) ────────────────────
create table public.blocked_days (
  day date primary key,
  reason text check (char_length(reason) <= 120)
);

-- ── Who can open the admin page ──────────────────────────────────────────
-- Phone numbers in international format without "+", e.g. 923001234567.
create table public.admins (
  id bigint generated always as identity primary key,
  phone text unique,
  email text unique,
  check (phone is not null or email is not null)
);

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.admins a
    where (a.phone is not null and a.phone = nullif(auth.jwt() ->> 'phone', ''))
       or (a.email is not null and lower(a.email) = lower(nullif(auth.jwt() ->> 'email', '')))
  );
$$;

-- ── Customer profiles ────────────────────────────────────────────────────
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text check (char_length(full_name) <= 80),
  email text check (char_length(email) <= 120),
  created_at timestamptz not null default now()
);

-- ── Bookings ─────────────────────────────────────────────────────────────
create type public.booking_status as enum
  ('pending_payment', 'confirmed', 'completed', 'cancelled', 'no_show');

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique default upper(substr(md5(gen_random_uuid()::text), 1, 6)),
  user_id uuid references auth.users on delete set null,
  customer_name text not null check (char_length(customer_name) between 2 and 80),
  customer_phone text,
  customer_email text check (char_length(customer_email) <= 120),
  car text not null check (char_length(car) between 2 and 80),
  service text not null check (char_length(service) between 1 and 40),
  notes text check (char_length(notes) <= 500),
  slot_start timestamptz not null,
  status public.booking_status not null,
  deposit_amount int not null default 0,
  payment_status text not null default 'not_required'
    check (payment_status in ('not_required', 'unpaid', 'paid', 'refunded')),
  hold_expires_at timestamptz,
  admin_note text check (char_length(admin_note) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index bookings_slot_start_idx on public.bookings (slot_start);
create index bookings_user_id_idx on public.bookings (user_id);

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;
create trigger bookings_touch before update on public.bookings
  for each row execute function public.touch_updated_at();
create trigger settings_touch before update on public.settings
  for each row execute function public.touch_updated_at();

-- A booking holds its slot while confirmed/completed, or while an unpaid deposit hold is still running.
create or replace function public.booking_is_active(p_status public.booking_status, p_hold_expires_at timestamptz)
returns boolean
language sql stable set search_path = ''
as $$
  select p_status in ('confirmed', 'completed')
      or (p_status = 'pending_payment' and p_hold_expires_at > now());
$$;

-- ── Availability for one day (public: no personal data) ──────────────────
create or replace function public.get_availability(p_day date)
returns table (slot_start timestamptz, remaining int)
language sql stable security definer set search_path = ''
as $$
  with s as (select * from public.settings where id),
       today as (select (now() at time zone 'Asia/Karachi')::date as d)
  select g.ts at time zone 'Asia/Karachi',
         greatest(
           s.cars_per_slot - (
             select count(*)::int from public.bookings b
             where b.slot_start = g.ts at time zone 'Asia/Karachi'
               and public.booking_is_active(b.status, b.hold_expires_at)
           ), 0)
  from s
  cross join today
  cross join lateral generate_series(
    p_day + s.open_time,
    p_day + s.close_time - make_interval(mins => s.slot_minutes),
    make_interval(mins => s.slot_minutes)
  ) as g(ts)
  where p_day between today.d and today.d + s.booking_days_ahead
    and not exists (select 1 from public.blocked_days bd where bd.day = p_day)
    and g.ts at time zone 'Asia/Karachi' >= now() + make_interval(mins => s.min_notice_minutes)
  order by 1;
$$;

-- ── Book a slot (signed-in customers) ────────────────────────────────────
create or replace function public.create_booking(
  p_slot_start timestamptz,
  p_service text,
  p_car text,
  p_name text,
  p_email text default null,
  p_notes text default null
)
returns public.bookings
language plpgsql volatile security definer set search_path = ''
as $$
declare
  s public.settings;
  v_uid uuid := auth.uid();
  v_local timestamp := p_slot_start at time zone 'Asia/Karachi';
  v_offset int;
  v_taken int;
  v_email text := nullif(lower(trim(coalesce(p_email, ''))), '');
  v_row public.bookings;
begin
  if v_uid is null then
    raise exception 'not_signed_in';
  end if;

  -- Locking the settings row makes concurrent bookings queue up, so a slot can't be overbooked.
  select * into s from public.settings where id for update;

  v_offset := extract(epoch from (v_local - (v_local::date + s.open_time)))::int / 60;
  if exists (select 1 from public.blocked_days bd where bd.day = v_local::date)
     or v_local < v_local::date + s.open_time
     or v_local + make_interval(mins => s.slot_minutes) > v_local::date + s.close_time
     or extract(second from v_local) <> 0
     or v_offset % s.slot_minutes <> 0
     or p_slot_start < now() + make_interval(mins => s.min_notice_minutes)
     or v_local::date > (now() at time zone 'Asia/Karachi')::date + s.booking_days_ahead
  then
    raise exception 'slot_unavailable';
  end if;

  if char_length(trim(coalesce(p_name, ''))) < 2
     or char_length(trim(coalesce(p_car, ''))) < 2
     or char_length(coalesce(p_service, '')) = 0
     or (v_email is not null and v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')
  then
    raise exception 'invalid_details';
  end if;

  if (select count(*) from public.bookings b
      where b.user_id = v_uid and b.slot_start > now()
        and public.booking_is_active(b.status, b.hold_expires_at)) >= 3
  then
    raise exception 'too_many_bookings';
  end if;

  select count(*) into v_taken from public.bookings b
  where b.slot_start = p_slot_start and public.booking_is_active(b.status, b.hold_expires_at);
  if v_taken >= s.cars_per_slot then
    raise exception 'slot_full';
  end if;

  insert into public.bookings (
    user_id, customer_name, customer_phone, customer_email, car, service, notes,
    slot_start, status, deposit_amount, payment_status, hold_expires_at
  ) values (
    v_uid,
    left(trim(p_name), 80),
    nullif(auth.jwt() ->> 'phone', ''),
    v_email,
    left(trim(p_car), 80),
    left(p_service, 40),
    nullif(left(trim(coalesce(p_notes, '')), 500), ''),
    p_slot_start,
    case when s.deposit_enabled then 'pending_payment' else 'confirmed' end::public.booking_status,
    case when s.deposit_enabled then s.deposit_amount else 0 end,
    case when s.deposit_enabled then 'unpaid' else 'not_required' end,
    case when s.deposit_enabled then now() + make_interval(mins => s.hold_minutes) end
  )
  returning * into v_row;

  insert into public.profiles (id, full_name, email)
  values (v_uid, left(trim(p_name), 80), v_email)
  on conflict (id) do update
    set full_name = excluded.full_name,
        email = coalesce(excluded.email, public.profiles.email);

  return v_row;
end $$;

-- ── Cancel own booking ───────────────────────────────────────────────────
create or replace function public.cancel_my_booking(p_id uuid)
returns public.bookings
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_row public.bookings;
begin
  update public.bookings
     set status = 'cancelled'
   where id = p_id
     and user_id = auth.uid()
     and status in ('confirmed', 'pending_payment')
     and slot_start > now()
  returning * into v_row;
  if v_row.id is null then
    raise exception 'cannot_cancel';
  end if;
  return v_row;
end $$;

-- ── Row Level Security ───────────────────────────────────────────────────
alter table public.settings enable row level security;
alter table public.blocked_days enable row level security;
alter table public.admins enable row level security;
alter table public.profiles enable row level security;
alter table public.bookings enable row level security;

create policy "settings readable" on public.settings for select to anon, authenticated using (true);
create policy "settings admin update" on public.settings for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "blocked days readable" on public.blocked_days for select to anon, authenticated using (true);
create policy "blocked days admin insert" on public.blocked_days for insert to authenticated
  with check (public.is_admin());
create policy "blocked days admin delete" on public.blocked_days for delete to authenticated
  using (public.is_admin());

create policy "own profile or admin" on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());
create policy "update own profile" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create policy "own bookings or admin" on public.bookings for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy "admin updates bookings" on public.bookings for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ── Grants (new tables are not exposed automatically in this project) ────
revoke all on public.settings, public.blocked_days, public.admins, public.profiles, public.bookings
  from anon, authenticated;
grant select on public.settings, public.blocked_days to anon, authenticated;
grant update (open_time, close_time, slot_minutes, cars_per_slot, booking_days_ahead,
              min_notice_minutes, deposit_enabled, deposit_amount, hold_minutes)
  on public.settings to authenticated;
grant insert, delete on public.blocked_days to authenticated;
grant select, update (full_name, email) on public.profiles to authenticated;
grant select on public.bookings to authenticated;
grant update (status, payment_status, admin_note) on public.bookings to authenticated;

revoke execute on function public.is_admin() from public, anon;
revoke execute on function public.get_availability(date) from public;
revoke execute on function public.create_booking(timestamptz, text, text, text, text, text) from public, anon;
revoke execute on function public.cancel_my_booking(uuid) from public, anon;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.get_availability(date) to anon, authenticated;
grant execute on function public.create_booking(timestamptz, text, text, text, text, text) to authenticated;
grant execute on function public.cancel_my_booking(uuid) to authenticated;
