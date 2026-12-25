-- new orders are numbered GC-... instead of XYZ-...
do $$ declare f record; begin
 for f in select oid from pg_proc where pronamespace='public'::regnamespace and prosrc like '%''XYZ-''%' loop
  execute replace(pg_get_functiondef(f.oid),'''XYZ-''','''GC-''');
 end loop;
end $$;
insert into settings(key,value) values('brand','Golden Charm') on conflict(key) do update set value=excluded.value;
