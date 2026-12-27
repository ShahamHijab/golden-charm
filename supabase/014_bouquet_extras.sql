alter table products add column if not exists stem_price int not null default 25000 check(stem_price>=0);
do $$ declare f record; begin
 for f in select oid from pg_proc where pronamespace='public'::regnamespace and proname='place_order' loop
  execute replace(replace(pg_get_functiondef(f.oid),'kind=''Wrapping''','kind in(''Wrapping'',''Extra'')'),
   'select name,price into bn,bc from products','select name,stem_price into bn,bc from products');
 end loop;
end $$;
-- starting prices (stored as Rs. x 100); change them later under Admin > Bouquet builder
update bouquet_parts set price=30000 where kind='Wrapping' and name ilike '%net%';
update bouquet_parts set price=20000 where kind='Wrapping' and name ilike '%crepe%';
insert into bouquet_parts(name,kind,price)
select v.n,'Extra',v.p from (values('Spiral',5000),('Long leaf',5000),('Butterfly',8000)) v(n,p)
where not exists(select 1 from bouquet_parts b where lower(b.name)=lower(v.n));
