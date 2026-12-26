create table materials(id serial primary key, name text unique not null, unit text not null default 'pieces', low_at numeric not null default 0 check(low_at>=0));
create table material_log(id serial primary key, material_id int not null references materials on delete cascade, kind text not null check(kind in('order','use')),
 qty numeric not null check(qty>0), cost numeric not null default 0 check(cost>=0), note text, day date not null default current_date);
create index on material_log(material_id);
alter table materials enable row level security; alter table material_log enable row level security;
create policy am on materials for all using(is_admin()) with check(is_admin());
create policy al on material_log for all using(is_admin()) with check(is_admin());
create view material_stock with (security_invoker=true) as
 select m.*, coalesce(sum(l.qty) filter(where l.kind='order'),0) ordered, coalesce(sum(l.qty) filter(where l.kind='use'),0) used,
  coalesce(sum(l.cost),0) spent from materials m left join material_log l on l.material_id=m.id group by m.id;
create function check_stock() returns trigger language plpgsql set search_path=public as $$
declare mid int; left_qty numeric;
begin
 if tg_op='DELETE' then mid:=old.material_id; else mid:=new.material_id; end if;
 perform 1 from materials where id=mid for update;
 select coalesce(sum(case when kind='order' then qty else -qty end),0) into left_qty from material_log where material_id=mid;
 if left_qty<0 then raise exception 'Not enough stock for that'; end if;
 return null;
end $$;
create trigger stock after insert or update or delete on material_log for each row execute function check_stock();
