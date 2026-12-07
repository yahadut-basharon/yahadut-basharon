-- התראות לטלפון: מי שנרשם באפליקציה מקבל התראה כשיוצא גיליון חדש.
-- מריצים פעם אחת: Supabase > SQL Editor > מדביקים > Run. אין כאן שום סוד.

-- הטלפונים שנרשמו להתראות
create table if not exists public.push_subs (
  endpoint text primary key check (
    char_length(endpoint) <= 1000 and
    endpoint ~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)/'
  ),
  p256dh text not null check (char_length(p256dh) between 20 and 200),
  auth text not null check (char_length(auth) between 8 and 100),
  created_at timestamptz not null default now()
);
alter table public.push_subs enable row level security;
-- בלי מדיניות גישה: אף אחד לא קורא את הטבלה מבחוץ. הכל עובר דרך הפונקציות למטה.

-- המפתחות של שירות ההתראות (נוצרים אוטומטית בפעם הראשונה)
create table if not exists public.push_config (
  id int primary key default 1 check (id = 1),
  public_key text not null,
  private_jwk text not null,
  created_at timestamptz not null default now()
);
alter table public.push_config enable row level security;

-- יומן ההתראות שנשלחו
create table if not exists public.push_log (
  id bigserial primary key,
  sent_at timestamptz not null default now(),
  title text,
  body text,
  total int,
  ok int,
  removed int
);
alter table public.push_log enable row level security;

-- ציבורי: המפתח הציבורי, הרשמה והסרה
create or replace function public.push_public_key()
returns text language sql stable security definer set search_path = public as $$
  select public_key from public.push_config where id = 1;
$$;

create or replace function public.push_subscribe(p_endpoint text, p_p256dh text, p_auth text)
returns void language sql security definer set search_path = public as $$
  insert into public.push_subs (endpoint, p256dh, auth) values (p_endpoint, p_p256dh, p_auth)
  on conflict (endpoint) do update set p256dh = excluded.p256dh, auth = excluded.auth;
$$;

create or replace function public.push_unsubscribe(p_endpoint text)
returns void language sql security definer set search_path = public as $$
  delete from public.push_subs where endpoint = p_endpoint;
$$;

-- למנהל בלבד
create or replace function public.push_admin_data()
returns json language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
  return json_build_object(
    'config', (select row_to_json(c) from public.push_config c where id = 1),
    'subs', coalesce((select json_agg(json_build_object('endpoint', endpoint, 'p256dh', p256dh, 'auth', auth)) from public.push_subs), '[]'::json)
  );
end $$;

create or replace function public.push_set_keys(p_public text, p_private text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
  insert into public.push_config (id, public_key, private_jwk) values (1, p_public, p_private) on conflict (id) do nothing;
end $$;

create or replace function public.push_remove(p_endpoints text[])
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
  delete from public.push_subs where endpoint = any(p_endpoints);
end $$;

create or replace function public.push_log_add(p_title text, p_body text, p_total int, p_ok int, p_removed int)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
  insert into public.push_log (title, body, total, ok, removed) values (left(p_title, 100), left(p_body, 250), p_total, p_ok, p_removed);
end $$;

create or replace function public.push_stats()
returns json language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
  return json_build_object(
    'ready', exists (select 1 from public.push_config where id = 1),
    'total', (select count(*) from public.push_subs),
    'week', (select count(*) from public.push_subs where created_at > now() - interval '7 days'),
    'log', coalesce((select json_agg(l order by l.sent_at desc) from (select sent_at, title, total, ok from public.push_log order by sent_at desc limit 8) l), '[]'::json)
  );
end $$;

revoke all on function public.push_admin_data() from public, anon;
revoke all on function public.push_set_keys(text, text) from public, anon;
revoke all on function public.push_remove(text[]) from public, anon;
revoke all on function public.push_log_add(text, text, int, int, int) from public, anon;
revoke all on function public.push_stats() from public, anon;

grant execute on function public.push_public_key() to anon, authenticated;
grant execute on function public.push_subscribe(text, text, text) to anon, authenticated;
grant execute on function public.push_unsubscribe(text) to anon, authenticated;
grant execute on function public.push_admin_data() to authenticated;
grant execute on function public.push_set_keys(text, text) to authenticated;
grant execute on function public.push_remove(text[]) to authenticated;
grant execute on function public.push_log_add(text, text, int, int, int) to authenticated;
grant execute on function public.push_stats() to authenticated;
