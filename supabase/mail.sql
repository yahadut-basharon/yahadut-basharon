-- העיתון במייל: הרשמה מהאתר, רשימת נמענים ושליחה דרך Kit.
-- מריצים פעם אחת, אחרי setup.sql: Supabase > SQL Editor > מדביקים > Run. אין כאן שום סוד.
-- כל הטבלאות נעולות: אף אחד לא קורא אותן מבחוץ. רק שירות השליחה (mail) ניגש אליהן.

create table if not exists public.mail_config (
  id int primary key default 1 check (id = 1),
  kit_key text not null check (char_length(kit_key) between 10 and 200),
  form_id bigint,
  from_email text check (char_length(from_email) <= 200),
  updated_at timestamptz not null default now()
);

-- הנמענים, כולל התיעוד של איך הם הסכימו לקבל את העיתון
create table if not exists public.mail_contacts (
  email text primary key check (email = lower(email) and char_length(email) between 5 and 200 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  name text check (char_length(name) <= 80),
  source text not null check (source in ('import', 'site')),
  consent text not null check (char_length(consent) between 3 and 500),
  status text not null default 'pending' check (status in ('pending', 'synced', 'error')),
  error text,
  created_at timestamptz not null default now(),
  synced_at timestamptz
);
create index if not exists mail_contacts_status on public.mail_contacts (status, created_at);

-- יומן השליחות. לכל גיליון יש שורה אחת בלבד של שליחה לכולם, ולכן אי אפשר לשלוח אותו פעמיים.
create table if not exists public.mail_log (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  claimed_at timestamptz not null default now(),
  issue numeric not null,
  kind text not null check (kind in ('test', 'all')),
  status text not null default 'draft' check (status in ('draft', 'sent')),
  subject text not null check (char_length(subject) <= 200),
  content_hash text not null,
  broadcast_id bigint
);
create unique index if not exists mail_log_once on public.mail_log (issue) where kind = 'all';

-- הגנה מפני הצפה של טופס ההרשמה (נשמרת רק טביעת אצבע, לא הכתובת עצמה)
create table if not exists public.mail_hits (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  ip_hash text not null,
  email_hash text not null
);
create index if not exists mail_hits_at on public.mail_hits (at);

alter table public.mail_config enable row level security;
alter table public.mail_contacts enable row level security;
alter table public.mail_log enable row level security;
alter table public.mail_hits enable row level security;
revoke all on public.mail_config, public.mail_contacts, public.mail_log, public.mail_hits from public, anon, authenticated;
grant select, insert, update, delete on public.mail_config, public.mail_contacts, public.mail_log, public.mail_hits to service_role;

-- ציבורי: האם ההרשמה פתוחה (כן/לא בלבד). עד שהחיבור מוכן, האתר לא מציג את הטופס.
create or replace function public.mail_open()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.mail_config where id = 1 and form_id is not null);
$$;

-- מחזירה true אם מותר להמשיך: עד 6 הרשמות בשעה מאותו מקום, 3 ביום לאותו מייל, ו-500 ביום בסך הכל
create or replace function public.mail_hit(p_ip text, p_email text)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  perform pg_advisory_xact_lock(732001);
  delete from public.mail_hits where at < now() - interval '2 days';
  if (select count(*) from public.mail_hits where ip_hash = p_ip and at > now() - interval '1 hour') >= 6
    or (select count(*) from public.mail_hits where email_hash = p_email and at > now() - interval '1 day') >= 3
    or (select count(*) from public.mail_hits where at > now() - interval '1 day') >= 500
  then return false; end if;
  insert into public.mail_hits (ip_hash, email_hash) values (p_ip, p_email);
  return true;
end $$;

create or replace function public.mail_counts()
returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'pending', count(*) filter (where status = 'pending'),
    'synced', count(*) filter (where status = 'synced'),
    'error', count(*) filter (where status = 'error'),
    'site', count(*) filter (where source = 'site'),
    'site_week', count(*) filter (where source = 'site' and created_at > now() - interval '7 days')
  ) from public.mail_contacts;
$$;

revoke all on function public.mail_open() from public;
revoke all on function public.mail_hit(text, text) from public, anon, authenticated;
revoke all on function public.mail_counts() from public, anon, authenticated;
grant execute on function public.mail_open() to anon, authenticated, service_role;
grant execute on function public.mail_hit(text, text) to service_role;
grant execute on function public.mail_counts() to service_role;
