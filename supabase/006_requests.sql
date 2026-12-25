-- private uploads: anyone may add an image, only the admin can view it
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('private','private',false,5242880,'{image/jpeg,image/png,image/webp}');
create policy up_private on storage.objects for insert to anon,authenticated with check(bucket_id='private');
create policy read_private on storage.objects for select to authenticated using(bucket_id='private' and is_admin());
alter table orders add proof text;
create table custom_requests(id serial primary key, code text unique not null default 'CR-'||upper(substr(md5(gen_random_uuid()::text),1,8)),
 name text not null, email text not null, phone text not null check(phone ~ '^03[0-9]{9}$'), description text not null check(length(description)<=2000),
 images text[] not null default '{}' check(cardinality(images)<=3), colours text, quantity int not null check(quantity between 1 and 100), budget text, needed_by date,
 quote int check(quote>0), production_days int, status text not null default 'New', order_number text, created_at timestamptz default now());
alter table custom_requests enable row level security;
create policy acr on custom_requests for all using(is_admin()) with check(is_admin());
create function request_custom(d jsonb) returns text language sql security definer set search_path=public as $$
 insert into custom_requests(name,email,phone,description,images,colours,quantity,budget,needed_by)
 values(d->>'name',d->>'email',d->>'phone',d->>'description',array(select jsonb_array_elements_text(d->'images')),d->>'colours',(d->>'quantity')::int,d->>'budget',nullif(d->>'needed_by','')::date) returning code $$;
create function get_request(p_code text,p_phone text) returns json language sql security definer set search_path=public as
$$ select json_build_object('status',status,'quote',quote,'days',production_days,'order',order_number) from custom_requests where code=upper(trim(p_code)) and phone=trim(p_phone) $$;
create function answer_quote(p_code text,p_phone text,p_accept boolean,p_city int,p_address text) returns text language plpgsql security definer set search_path=public as $$
declare r custom_requests; c cities; num text;
begin
 select * into r from custom_requests where code=upper(trim(p_code)) and phone=trim(p_phone) and status='Quoted' for update;
 if not found then raise exception 'No open quote found'; end if;
 if not p_accept then update custom_requests set status='Declined' where id=r.id; return null; end if;
 select * into c from cities where id=p_city and active;
 if c.id is null or coalesce(trim(p_address),'')='' then raise exception 'Choose a city and enter your address'; end if;
 num:='XYZ-'||to_char(now(),'YYYY')||'-'||lpad(nextval('order_seq')::text,5,'0');
 insert into orders(number,name,phone,email,address,city,items,shipping,total,user_id) values(num,r.name,r.phone,r.email,p_address,c.name,
  jsonb_build_array(jsonb_build_object('name','Custom order '||r.code,'qty',1,'unit',r.quote,'opts','[]'::jsonb,'note',left(r.description,300))),c.fee,r.quote+c.fee,auth.uid());
 update custom_requests set status='Accepted',order_number=num where id=r.id;
 return num;
end $$;
create function submit_proof(p_number text,p_phone text,p_path text) returns void language plpgsql security definer set search_path=public as $$
begin
 update orders set proof=p_path,payment='Processing' where number=upper(trim(p_number)) and phone=trim(p_phone) and payment in('Pending','Failed') and status<>'Cancelled';
 if not found then raise exception 'This order is not awaiting payment'; end if;
end $$;
create table wishlists(user_id uuid default auth.uid() references auth.users on delete cascade, product_id uuid references products on delete cascade, primary key(user_id,product_id));
alter table wishlists enable row level security;
create policy own_wish on wishlists for all using(user_id=auth.uid()) with check(user_id=auth.uid());
