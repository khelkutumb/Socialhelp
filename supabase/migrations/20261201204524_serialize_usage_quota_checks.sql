create or replace function public.consume_usage(p_provider text,p_tool_key text)
returns boolean language plpgsql security invoker set search_path=pg_catalog,public,auth as $$
declare v_uid uuid:=auth.uid(); v_is_guest boolean:=coalesce((auth.jwt()->>'is_anonymous')::boolean,false); v_limit integer:=case when coalesce((auth.jwt()->>'is_anonymous')::boolean,false) then 5 else 30 end; v_count integer;
begin
 if v_uid is null then raise exception 'Authentication required' using errcode='28000'; end if;
 perform pg_advisory_xact_lock(hashtextextended(v_uid::text,0));
 select count(*) into v_count from public.usage_events where created_at>=now()-interval '24 hours' and (owner_id=v_uid or guest_id=v_uid);
 if v_count>=v_limit then return false; end if;
 insert into public.usage_events(owner_id,guest_id,provider,tool_key,units) values(case when v_is_guest then null else v_uid end,case when v_is_guest then v_uid else null end,left(coalesce(p_provider,'unknown'),40),left(coalesce(p_tool_key,'content'),80),1);
 return true;
end; $$;
