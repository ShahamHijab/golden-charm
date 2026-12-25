create table subscribers(email text primary key, token uuid not null default gen_random_uuid(), active boolean not null default true);
create table notification_logs(key text, email text, status text not null, created_at timestamptz default now(), primary key(key,email));
alter table subscribers enable row level security; alter table notification_logs enable row level security;
create policy ns on subscribers for all using(is_admin()) with check(is_admin());
create policy nl on notification_logs for select using(is_admin());
-- products that already exist are not announced
alter table products add announced_at timestamptz;
update products set announced_at=now();
create function subscribe(p_email text) returns void language plpgsql security definer set search_path=public as $$
begin
 if p_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Enter a valid email'; end if;
 insert into subscribers(email) values(lower(trim(p_email))) on conflict do nothing;
end $$;
