do $$
declare w uuid := (select id from cc_clients where slug='wildflowers'); f uuid := (select id from cc_clients where slug='funnal');
 t1 uuid; t2 uuid; t3 uuid; n int; m int; k text; r text;
begin
  insert into cp_portals(client_id,is_open) values (w,false),(f,true);
  insert into cp_tasks(client_id,title) values (w,'a') returning id into t1;
  insert into cp_tasks(client_id,title,owner) values (w,'b','funnal') returning id into t2;
  insert into cp_tasks(client_id,title) values (f,'c') returning id into t3;
  insert into cp_payments(client_id,label,amount) values (w,'x',1),(f,'y',2);
  insert into cp_docs(client_id,title,url) values (w,'x','https://a.b'),(f,'y','https://a.b');
  insert into cp_projects(client_id,kind) values (w,'website'),(f,'crm');
  perform set_config('request.jwt.claims','{"email":"amy@x"}',true); set local role authenticated;
  select count(*) into n from cp_tasks; select count(*) into m from cp_portals; raise notice 'closed portal: tasks % portals %',n,m;
  begin perform cp_tick(t1,true); raise notice 'BAD tick while closed'; exception when others then raise notice 'ok tick while closed refused'; end;
  update cp_portals set is_open=true; get diagnostics n=row_count; raise notice 'open own portal rows % (want 0)',n;
  reset role; update cp_portals set is_open=true where client_id=w; set local role authenticated;
  foreach k in array array['cp_portals','cp_projects','cp_tasks','cp_docs','cp_payments'] loop
    execute format('select count(*), count(*) filter (where client_id<>%L) from %I',w,k) into n,m; raise notice 'client reads %: % rows, % of others',k,n,m;
    execute format('update %I set client_id=client_id',k); get diagnostics n=row_count; if n>0 then raise notice 'BAD update %',k; end if;
    execute format('delete from %I',k); get diagnostics n=row_count; if n>0 then raise notice 'BAD delete %',k; end if;
    begin execute format('truncate %I',k); raise notice 'BAD truncate'; exception when others then null; end;
  end loop;
  begin insert into cp_docs(client_id,title,url) values (w,'z','https://a.b'); raise notice 'BAD insert'; exception when others then raise notice 'ok insert refused'; end;
  perform cp_tick(t1,true); raise notice 'ok tick own';
  begin perform cp_tick(t2,true); raise notice 'BAD tick funnal step'; exception when others then raise notice 'ok funnal step refused'; end;
  begin perform cp_tick(t3,true); raise notice 'BAD tick other client'; exception when others then raise notice 'ok other client refused'; end;
  reset role; set local role authenticated; perform set_config('request.jwt.claims','{"email":"stranger@x"}',true);
  select count(*) into n from cp_tasks; raise notice 'unknown login sees %',n;
  reset role; perform set_config('request.jwt.claims','{}',true); set local role anon;
  foreach k in array array['cp_portals','cp_projects','cp_tasks','cp_docs','cp_payments'] loop begin execute 'select 1 from '||k; raise notice 'BAD anon read %',k; exception when others then null; end; end loop;
  begin perform cp_tick(t1,true); raise notice 'BAD anon tick'; exception when others then raise notice 'ok logged out refused everywhere'; end;
  reset role; perform set_config('request.jwt.claims','{"email":"sam@x"}',true); set local role authenticated;
  select count(*) into n from cp_tasks; update cp_tasks set title='q'; get diagnostics m=row_count; raise notice 'Sam sees % edits %',n,m;
  begin insert into cp_docs(client_id,title,url) values (w,'z','javascript:alert(1)'); raise notice 'BAD url'; exception when others then raise notice 'ok bad link refused'; end;
  reset role;
end $$;
