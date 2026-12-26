alter table products add column if not exists stem_url text;
insert into categories(name) values('Flowers'),('Bouquets') on conflict(name) do nothing;
-- wrapping options; set their prices under Admin > Bouquet builder
insert into bouquet_parts(name,kind,price)
select v,'Wrapping',0 from unnest(array['Black crepe paper','White crepe paper','Black net with beads','White net with beads']) v
where not exists(select 1 from bouquet_parts b where lower(b.name)=lower(v));
create or replace function place_order(p_name text,p_phone text,p_email text,p_address text,p_city int,p_items jsonb,p_coupon text default null)
returns json language plpgsql security definer set search_path=public as $$
declare i jsonb; p products; c cities; q int; unit int; sub int:=0; lines jsonb:='[]'; num text; bn text; bc int; kv record; names jsonb; off int:=0;
begin
 if coalesce(trim(p_name),'')='' or p_phone !~ '^03[0-9]{9}$' or coalesce(trim(p_address),'')='' then raise exception 'Check your contact details'; end if;
 if coalesce(jsonb_array_length(p_items),0) not between 1 and 30 then raise exception 'Cart is empty or too large'; end if;
 select * into c from cities where id=p_city and active; if not found then raise exception 'City not supported'; end if;
 for i in select * from jsonb_array_elements(p_items) loop
  if i ? 'bouquet' then
   q:=(i->>'qty')::int; if q is null or q not between 1 and 50 then raise exception 'Invalid quantity'; end if;
   unit:=0; names:='[]';
   for kv in select * from jsonb_each_text(i->'bouquet') loop
    if kv.key ~ '^[0-9]+$' then
     select name,price into bn,bc from bouquet_parts where id=kv.key::int and active and kind='Wrapping';
    else
     select name,price into bn,bc from products where id=kv.key::uuid and published and category='Flowers' and stem_url is not null;
    end if;
    if not found or kv.value::int not between 1 and 30 then raise exception 'Please rebuild your bouquet'; end if;
    unit:=unit+bc*kv.value::int; names:=names||to_jsonb(kv.value||' x '||bn);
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
 num:='GC-'||to_char(now(),'YYYY')||'-'||lpad(nextval('order_seq')::text,5,'0');
 insert into orders(number,name,phone,email,address,city,items,shipping,discount,total,user_id) values(num,p_name,p_phone,p_email,p_address,c.name,lines,c.fee,off,sub+c.fee-off,auth.uid());
 return json_build_object('number',num,'total',sub+c.fee-off);
end $$;
