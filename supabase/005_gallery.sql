create table gallery(id serial primary key, image_url text not null, caption text, position int not null default 0, visible boolean not null default true);
alter table gallery enable row level security;
create policy rg on gallery for select using(visible or is_admin());
create policy ag on gallery for all using(is_admin()) with check(is_admin());
insert into homepage_sections(kind,title,position) values('gallery','Loved by our customers',7);
