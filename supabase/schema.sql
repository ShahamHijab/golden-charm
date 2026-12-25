create table profiles(id uuid primary key references auth.users on delete cascade, role text not null default 'customer' check(role in('customer','admin')));
create table products(id uuid primary key default gen_random_uuid(), name text not null, slug text unique not null, category text not null, description text,
 price int not null check(price>=0), image_url text, options jsonb not null default '[]', production_days int not null default 5, published boolean not null default true, created_at timestamptz default now());
create table cities(id serial primary key, name text unique not null, fee int not null check(fee>=0), active boolean not null default true);
create sequence order_seq;
create table orders(id uuid primary key default gen_random_uuid(), number text unique not null, name text not null, phone text not null, email text not null,
 address text not null, city text not null, items jsonb not null, shipping int not null, total int not null,
 status text not null default 'Pending confirmation', payment text not null default 'Pending', created_at timestamptz default now());

create function is_admin() returns boolean language sql security definer set search_path=public as
$$ select exists(select 1 from profiles where id=auth.uid() and role='admin') $$;

alter table profiles enable row level security;
alter table products enable row level security;
alter table cities enable row level security;
alter table orders enable row level security;
create policy read_products on products for select using(published or is_admin());
create policy admin_products on products for all using(is_admin()) with check(is_admin());
create policy read_cities on cities for select using(true);
create policy admin_cities on cities for all using(is_admin()) with check(is_admin());
create policy admin_orders on orders for all using(is_admin()) with check(is_admin());

-- prices and fees are always calculated here, never taken from the browser
create function track_order(p_number text,p_phone text) returns json language sql security definer set search_path=public as
$$ select json_build_object('number',number,'status',status,'payment',payment,'total',total) from orders where number=upper(trim(p_number)) and phone=trim(p_phone) $$;

-- sample data (fees and prices are placeholders, in paisa)
insert into cities(name,fee) values('Faisalabad',15000),('Lahore',20000),('Islamabad',25000),('Rawalpindi',25000),('Karachi',30000);
insert into products(name,slug,category,description,price,options) values
('Rose bouquet','rose-bouquet','Bouquets','Six handmade roses.',125000,'[{"label":"Premium wrapping","price":20000},{"label":"Message card","price":10000}]'),
('Sunflower stem','sunflower-stem','Flowers','A single bright stem.',35000,'[]');

-- accounts, catalogue and marketing
alter table profiles add email text, add full_name text, add phone text, add address text;
alter table orders add user_id uuid references auth.users, add discount int not null default 0, add payment_ref text;
create table categories(id serial primary key, name text unique not null, image_url text, active boolean not null default true);
create table coupons(id serial primary key, code text unique not null check(code=upper(code)), percent int not null check(percent between 1 and 90), expires date, active boolean not null default true);
create table reviews(id serial primary key, product_id uuid references products on delete cascade, user_id uuid references auth.users, author text, rating int check(rating between 1 and 5), body text, approved boolean not null default false);
create table settings(id serial primary key, key text unique not null, value text);
alter table categories enable row level security; alter table coupons enable row level security;
alter table reviews enable row level security; alter table settings enable row level security;
create policy a1 on categories for all using(is_admin()) with check(is_admin());
create policy r1 on categories for select using(true);
create policy a2 on coupons for all using(is_admin()) with check(is_admin());
create policy a3 on reviews for all using(is_admin()) with check(is_admin());
create policy a4 on settings for all using(is_admin()) with check(is_admin());
create policy r4 on settings for select using(true);
create policy own_orders on orders for select using(user_id=auth.uid());
create policy see_profile on profiles for select using(id=auth.uid() or is_admin());
create policy edit_profile on profiles for update using(id=auth.uid() or is_admin());
-- users may edit contact details only, never role
revoke update on profiles from anon, authenticated;
grant update(full_name,phone,address) on profiles to authenticated;
create function new_user() returns trigger language plpgsql security definer set search_path=public as
$$ begin insert into profiles(id,email,full_name,phone) values(new.id,new.email,new.raw_user_meta_data->>'full_name',new.raw_user_meta_data->>'phone'); return new; end $$;
create trigger on_signup after insert on auth.users for each row execute function new_user();
insert into categories(name) values('Flowers'),('Bouquets'),('Cute creations'),('Accessories'),('Personalized gifts'),('Gift sets');
create function place_order(p_name text,p_phone text,p_email text,p_address text,p_city int,p_items jsonb,p_coupon text default null)
returns json language plpgsql security definer set search_path=public as $$
declare i jsonb; p products; c cities; q int; unit int; sub int:=0; lines jsonb:='[]'; num text; off int:=0;
begin
 if coalesce(trim(p_name),'')='' or p_phone !~ '^03[0-9]{9}$' or coalesce(trim(p_address),'')='' then raise exception 'Check your contact details'; end if;
 if coalesce(jsonb_array_length(p_items),0) not between 1 and 30 then raise exception 'Cart is empty or too large'; end if;
 select * into c from cities where id=p_city and active; if not found then raise exception 'City not supported'; end if;
 for i in select * from jsonb_array_elements(p_items) loop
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

