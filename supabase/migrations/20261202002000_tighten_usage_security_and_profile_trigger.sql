
create or replace function public.consume_usage(p_provider text, p_tool_key text)
returns boolean
language plpgsql
security invoker
set search_path = pg_catalog, public, auth
as $$
declare
  v_uid uuid := auth.uid();
  v_is_guest boolean := coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false);
  v_limit integer := case when coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then 5 else 30 end;
  v_count integer;
begin
  if v_uid is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;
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
grant insert on public.usage_events to authenticated;
drop policy if exists usage_insert_owner_or_guest on public.usage_events;
create policy usage_insert_owner_or_guest on public.usage_events for insert to authenticated
with check (((select auth.uid())=owner_id and guest_id is null) or ((select auth.uid())=guest_id and owner_id is null));

create index if not exists calendar_items_owner_id_idx on public.calendar_items(owner_id);
create index if not exists calendar_items_workspace_id_idx on public.calendar_items(workspace_id);
create index if not exists content_templates_owner_id_idx on public.content_templates(owner_id);
create index if not exists content_templates_workspace_id_idx on public.content_templates(workspace_id);
create index if not exists generated_content_workspace_id_idx on public.generated_content(workspace_id);

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
begin
  insert into public.profiles(id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;
revoke all on function private.handle_new_user() from public, anon, authenticated;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function private.handle_new_user();
