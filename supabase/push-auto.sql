-- התראה אוטומטית על גיליון חדש. מריצים פעם אחת, אחרי push.sql: Supabase > SQL Editor > מדביקים > Run.
-- מה שיש כאן הוא רק "טביעת אצבע" של מפתח השליחה, לא המפתח עצמו. אין כאן שום סוד.

alter table public.push_config add column if not exists last_issue numeric;
alter table public.push_config add column if not exists token_hash text;
update public.push_config set token_hash = '0676c356c2e5154af304a914421bb065871335421486015328991204dd75c260', last_issue = coalesce(last_issue, 729) where id = 1; -- על גיליון 729 כבר נשלחה התראה

-- מי מורשה לשלוח: מנהל האתר, או מי שמחזיק במפתח השליחה האוטומטית
create or replace function public.push_ok(p_token text)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_admin() or (
    p_token is not null and char_length(p_token) >= 30 and
    exists (select 1 from public.push_config where id = 1 and token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex'))
  );
$$;

drop function if exists public.push_admin_data();
drop function if exists public.push_remove(text[]);
drop function if exists public.push_log_add(text, text, int, int, int);

create or replace function public.push_admin_data(p_token text default null)
returns json language plpgsql stable security definer set search_path = public as $$
begin
  if not public.push_ok(p_token) then raise exception 'not admin'; end if;
  return json_build_object(
    'config', (select json_build_object('public_key', public_key, 'private_jwk', private_jwk, 'last_issue', last_issue) from public.push_config where id = 1),
    'subs', coalesce((select json_agg(json_build_object('endpoint', endpoint, 'p256dh', p256dh, 'auth', auth)) from public.push_subs), '[]'::json)
  );
end $$;

create or replace function public.push_remove(p_endpoints text[], p_token text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.push_ok(p_token) then raise exception 'not admin'; end if;
  delete from public.push_subs where endpoint = any(p_endpoints);
end $$;

create or replace function public.push_log_add(p_title text, p_body text, p_total int, p_ok int, p_removed int, p_issue numeric default null, p_token text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.push_ok(p_token) then raise exception 'not admin'; end if;
  insert into public.push_log (title, body, total, ok, removed) values (left(p_title, 100), left(p_body, 250), p_total, p_ok, p_removed);
  if p_issue is not null then
    update public.push_config set last_issue = greatest(coalesce(last_issue, 0), p_issue) where id = 1;
  end if;
end $$;

create or replace function public.push_stats()
returns json language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
  return json_build_object(
    'ready', exists (select 1 from public.push_config where id = 1),
    'last_issue', (select last_issue from public.push_config where id = 1),
    'total', (select count(*) from public.push_subs),
    'week', (select count(*) from public.push_subs where created_at > now() - interval '7 days'),
    'log', coalesce((select json_agg(l order by l.sent_at desc) from (select sent_at, title, total, ok from public.push_log order by sent_at desc limit 8) l), '[]'::json)
  );
end $$;

revoke all on function public.push_ok(text) from public;
grant execute on function public.push_ok(text) to anon, authenticated;
grant execute on function public.push_admin_data(text) to anon, authenticated;
grant execute on function public.push_remove(text[], text) to anon, authenticated;
grant execute on function public.push_log_add(text, text, int, int, int, numeric, text) to anon, authenticated;
