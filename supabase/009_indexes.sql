create index on orders(user_id);
create index on orders(created_at desc);
create index on views(product_id,created_at);
create index on products(published,created_at desc);
create index on reviews(product_id) where approved;
