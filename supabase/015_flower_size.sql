alter table products add column if not exists flower_size text not null default 'big' check(flower_size in('big','small'));
