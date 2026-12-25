create table bouquet_parts(id serial primary key, name text not null, kind text not null default 'Flower', price int not null check(price>=0), active boolean not null default true);
create table views(product_id uuid references products on delete cascade, created_at timestamptz default now());
alter table bouquet_parts enable row level security; alter table views enable row level security;
create policy rbp on bouquet_parts for select using(active or is_admin());
create policy abp on bouquet_parts for all using(is_admin()) with check(is_admin());
alter table orders add gift jsonb, add method text not null default 'cod', add advance int not null default 0;
-- large cash-on-delivery orders need an advance (limits come from store settings, in Rs.)
create function set_advance() returns trigger language plpgsql security definer set search_path=public as $$
declare lim numeric; pct numeric;
begin
 select nullif(value,'')::numeric*100 into lim from settings where key='cod_limit';
 select nullif(value,'')::numeric into pct from settings where key='advance_percent';
 new.advance:=case when new.method='cod' and new.total>lim and pct between 1 and 100 then round(new.total*pct/100) else 0 end;
 return new;
end $$;
create trigger advance before insert or update of total,method on orders for each row execute function set_advance();

create or replace function place_order(p_name text,p_phone text,p_email text,p_address text,p_city int,p_items jsonb,p_coupon text default null)
returns json language plpgsql security definer set search_path=public as $$
declare i jsonb; p products; c cities; q int; unit int; sub int:=0; lines jsonb:='[]'; num text; bp bouquet_parts; kv record; names jsonb; off int:=0;
begin
 if coalesce(trim(p_name),'')='' or p_phone !~ '^03[0-9]{9}$' or coalesce(trim(p_address),'')='' then raise exception 'Check your contact details'; end if;
 if coalesce(jsonb_array_length(p_items),0) not between 1 and 30 then raise exception 'Cart is empty or too large'; end if;
 select * into c from cities where id=p_city and active; if not found then raise exception 'City not supported'; end if;
 for i in select * from jsonb_array_elements(p_items) loop
  if i ? 'bouquet' then
   q:=(i->>'qty')::int; if q is null or q not between 1 and 50 then raise exception 'Invalid quantity'; end if;
   unit:=0; names:='[]';
   for kv in select * from jsonb_each_text(i->'bouquet') loop
    select * into bp from bouquet_parts where id=kv.key::int and active;
    if not found or kv.value::int not between 1 and 30 then raise exception 'Please rebuild your bouquet'; end if;
    unit:=unit+bp.price*kv.value::int; names:=names||to_jsonb(kv.value||' x '||bp.name);
   end loop;
   if unit=0 then raise exception 'Your bouquet is empty'; end if;
   sub:=sub+unit*q; lines:=lines||jsonb_build_object('name','Custom bouquet','qty',q,'unit',unit,'opts',names);
   continue;
  end if;
  select * into p from products where id=(i->>'id')::uuid and published; if not found then raise exception 'A product is no longer available'; end if;
  q:=(i->>'qty')::int; if q is null or q not between 1 and 50 then raise exception 'Invalid quantity'; end if;
  select p.price+coalesce(sum((o->>'price')::int),0) into unit from jsonb_array_elements(p.options) o where (i->'opts') ? (o->>'label');
  sub:=sub+unit*q;
  lines:=lines||jsonb_build_object('id',p.id,'name',p.name,'qty',q,'unit',unit,'opts',coalesce(i->'opts','[]'),'note',left(i->>'note',300));
 end loop;
 if coalesce(trim(p_coupon),'')<>'' then
  select sub*percent/100 into off from coupons where code=upper(trim(p_coupon)) and active and (expires is null or expires>=current_date);
  if not found then raise exception 'Discount code is not valid'; end if;
 end if;
 num:='XYZ-'||to_char(now(),'YYYY')||'-'||lpad(nextval('order_seq')::text,5,'0');
 insert into orders(number,name,phone,email,address,city,items,shipping,discount,total,user_id) values(num,p_name,p_phone,p_email,p_address,c.name,lines,c.fee,off,sub+c.fee-off,auth.uid());
 return json_build_object('number',num,'total',sub+c.fee-off);
end $$;
create function place_order_v2(p_name text,p_phone text,p_email text,p_address text,p_city int,p_items jsonb,p_coupon text,p_method text,p_gift jsonb)
returns json language plpgsql security definer set search_path=public as $$
declare r json; fee int:=0; o orders;
begin
 if p_method not in('cod','transfer') then raise exception 'Choose a payment method'; end if;
 r:=place_order(p_name,p_phone,p_email,p_address,p_city,p_items,p_coupon);
 if p_gift is not null and (p_gift->>'wrap')::boolean then
  select coalesce(nullif(value,'')::numeric*100,0) into fee from settings where key='gift_wrap_fee';
 end if;
 update orders set method=p_method,gift=p_gift,total=total+coalesce(fee,0) where number=r->>'number' returning * into o;
 return json_build_object('number',o.number,'total',o.total,'advance',o.advance);
end $$;
create or replace function track_order(p_number text,p_phone text) returns json language sql security definer set search_path=public as
$$ select json_build_object('number',number,'status',status,'payment',payment,'total',total,'advance',advance) from orders where number=upper(trim(p_number)) and phone=trim(p_phone) $$;
create function log_view(p_product uuid) returns void language sql security definer set search_path=public as
$$ insert into views(product_id) select id from products where id=p_product and published $$;
create function product_stats(p_days int) returns table(name text,views bigint,sold bigint) language sql security definer set search_path=public as $$
 select p.name,
  (select count(*) from views v where v.product_id=p.id and v.created_at>now()-make_interval(days=>p_days)),
  (select coalesce(sum((i->>'qty')::int),0) from orders o, jsonb_array_elements(o.items) i where i->>'id'=p.id::text and o.status not in('Cancelled','Returned') and o.created_at>now()-make_interval(days=>p_days))
 from products p where is_admin() order by 2 desc,3 desc limit 20 $$;
