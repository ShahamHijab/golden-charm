-- run after schema.sql
alter table products add featured boolean not null default false;
create table banners(id serial primary key, title text not null, image_url text, link text, starts date, ends date, active boolean not null default true);
create table homepage_sections(id serial primary key, kind text not null, title text, body text, position int not null default 0, visible boolean not null default true);
alter table banners enable row level security; alter table homepage_sections enable row level security;
create policy rb on banners for select using((active and (starts is null or starts<=current_date) and (ends is null or ends>=current_date)) or is_admin());
create policy ab on banners for all using(is_admin()) with check(is_admin());
create policy rh on homepage_sections for select using(visible or is_admin());
create policy ah on homepage_sections for all using(is_admin()) with check(is_admin());
insert into homepage_sections(kind,title,position) values('headline',null,1),('banners',null,2),('categories','Shop by category',3),
('featured','Featured creations',4),('new','New arrivals',5),('products','All creations',6);

alter table reviews add unique(product_id,user_id);
-- only customers with a delivered order containing the product can review it
create function submit_review(p_product uuid,p_rating int,p_body text) returns void language plpgsql security definer set search_path=public as $$
begin
 if not exists(select 1 from orders where user_id=auth.uid() and status='Delivered' and items @> jsonb_build_array(jsonb_build_object('id',p_product))) then
  raise exception 'You can review a product after it is delivered'; end if;
 insert into reviews(product_id,user_id,author,rating,body)
  values(p_product,auth.uid(),coalesce((select full_name from profiles where id=auth.uid()),'Customer'),p_rating,left(p_body,500))
  on conflict(product_id,user_id) do update set rating=excluded.rating,body=excluded.body,approved=false;
end $$;
create function product_reviews(p_product uuid) returns table(author text,rating int,body text) language sql security definer set search_path=public as
$$ select author,rating,body from reviews where product_id=p_product and approved order by id desc $$;
