-- social providers send the name under different keys
create or replace function new_user() returns trigger language plpgsql security definer set search_path=public as
$$ begin insert into profiles(id,email,full_name,phone)
 values(new.id,new.email,coalesce(new.raw_user_meta_data->>'full_name',new.raw_user_meta_data->>'name'),new.raw_user_meta_data->>'phone'); return new; end $$;
