-- ספירת לחיצות על לוגואים של לקוחות. מריצים פעם אחת: Supabase > SQL Editor > מדביקים > Run.
create table if not exists public.client_clicks (
  day date not null default ((now() at time zone 'Asia/Jerusalem')::date),
  name text not null,
  n int not null default 0,
  primary key (day, name)
);
alter table public.client_clicks enable row level security; -- גישה רק דרך הפונקציות שלמטה

-- גולש לחץ על לוגו: מוסיפים 1 לספירה של היום
create or replace function public.client_click(p_name text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_name is null or char_length(trim(p_name)) = 0 or char_length(p_name) > 80 then return; end if;
  insert into public.client_clicks (name, n) values (trim(p_name), 1)
  on conflict (day, name) do update set n = public.client_clicks.n + 1;
end $$;

-- למנהל בלבד: סיכום לכל לקוח
create or replace function public.client_clicks_stats()
returns json language plpgsql stable security definer set search_path = public as $$
declare today date := (now() at time zone 'Asia/Jerusalem')::date;
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
  return coalesce((select json_object_agg(name, json_build_object('total', total, 'd30', d30, 'month', mon)) from (
    select name, sum(n) total,
      sum(n) filter (where day > today - 30) d30,
      sum(n) filter (where date_trunc('month', day) = date_trunc('month', today)) mon
    from public.client_clicks group by name) s), '{}'::json);
end $$;

grant execute on function public.client_click(text) to anon, authenticated;
grant execute on function public.client_clicks_stats() to authenticated;
