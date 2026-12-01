
create or replace function public.consume_usage(p_provider text, p_tool_key text)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public, auth
as $$
declare
  v_uid uuid := auth.uid();
  v_is_guest boolean;
  v_limit integer;
  v_count integer;
begin
  if v_uid is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;
  select coalesce(is_anonymous, false) into v_is_guest from auth.users where id = v_uid;
  if not found then
    raise exception 'Invalid account' using errcode = '28000';
  end if;
  v_limit := case when v_is_guest then 5 else 30 end;
  select count(*) into v_count from public.usage_events
    where created_at >= now() - interval '24 hours'
      and (owner_id = v_uid or guest_id = v_uid);
  if v_count >= v_limit then return false; end if;
  insert into public.usage_events(owner_id, guest_id, provider, tool_key, units)
    values (case when v_is_guest then null else v_uid end,
            case when v_is_guest then v_uid else null end,
            left(coalesce(p_provider, 'unknown'), 40),
            left(coalesce(p_tool_key, 'content'), 80), 1);
  return true;
end;
$$;
revoke all on function public.consume_usage(text,text) from public, anon;
grant execute on function public.consume_usage(text,text) to authenticated;
