create extension if not exists pgcrypto;

create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text,
 preferred_language text not null default 'en' check (preferred_language in ('en','hi')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.workspaces (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid references auth.users(id) on delete cascade,
 guest_id uuid,
 platform text not null check (platform in ('instagram','facebook','x','linkedin','youtube','threads','whatsapp')),
 name text not null,
 brand_voice text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 check ((owner_id is not null) <> (guest_id is not null))
);
create unique index workspaces_owner_platform_uq on public.workspaces(owner_id,platform) where owner_id is not null;
create unique index workspaces_guest_platform_uq on public.workspaces(guest_id,platform) where guest_id is not null;
create table public.generated_content (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.workspaces(id) on delete cascade,
 owner_id uuid references auth.users(id) on delete cascade,
 guest_id uuid,
 tool_key text not null,
 input jsonb not null default '{}'::jsonb,
 content text not null,
 language text not null default 'en' check (language in ('en','hi')),
 is_saved boolean not null default false,
 created_at timestamptz not null default now(),
 check ((owner_id is not null) <> (guest_id is not null))
);
create index generated_content_owner_created_idx on public.generated_content(owner_id,created_at desc);
create index generated_content_guest_created_idx on public.generated_content(guest_id,created_at desc);
create table public.content_templates (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid references auth.users(id) on delete cascade,
 workspace_id uuid references public.workspaces(id) on delete cascade,
 name text not null,
 tool_key text not null,
 template jsonb not null default '{}'::jsonb,
 is_public boolean not null default false,
 created_at timestamptz not null default now()
);
create table public.calendar_items (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.workspaces(id) on delete cascade,
 owner_id uuid references auth.users(id) on delete cascade,
 guest_id uuid,
 title text not null,
 caption text,
 scheduled_for timestamptz,
 status text not null default 'draft' check (status in ('draft','planned','published')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 check ((owner_id is not null) <> (guest_id is not null))
);
create table public.usage_events (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid references auth.users(id) on delete cascade,
 guest_id uuid,
 provider text not null,
 tool_key text not null,
 units integer not null default 1 check (units > 0),
 created_at timestamptz not null default now(),
 check ((owner_id is not null) <> (guest_id is not null))
);
create index usage_events_owner_created_idx on public.usage_events(owner_id,created_at desc);

alter table public.profiles enable row level security;
alter table public.workspaces enable row level security;
alter table public.generated_content enable row level security;
alter table public.content_templates enable row level security;
alter table public.calendar_items enable row level security;
alter table public.usage_events enable row level security;

create policy profiles_select_own on public.profiles for select to authenticated using ((select auth.uid())=id);
create policy profiles_insert_own on public.profiles for insert to authenticated with check ((select auth.uid())=id);
create policy profiles_update_own on public.profiles for update to authenticated using ((select auth.uid())=id) with check ((select auth.uid())=id);

create policy workspaces_select_owner_or_guest on public.workspaces for select to authenticated using ((select auth.uid())=owner_id or ((select auth.uid())=guest_id and owner_id is null));
create policy workspaces_insert_owner_or_guest on public.workspaces for insert to authenticated with check (((select auth.uid())=owner_id and guest_id is null) or ((select auth.uid())=guest_id and owner_id is null));
create policy workspaces_update_owner_or_guest on public.workspaces for update to authenticated using ((select auth.uid())=owner_id or ((select auth.uid())=guest_id and owner_id is null)) with check ((select auth.uid())=owner_id or ((select auth.uid())=guest_id and owner_id is null));
create policy workspaces_delete_owner_or_guest on public.workspaces for delete to authenticated using ((select auth.uid())=owner_id or ((select auth.uid())=guest_id and owner_id is null));

create policy content_select_owner_or_guest on public.generated_content for select to authenticated using ((select auth.uid())=owner_id or ((select auth.uid())=guest_id and owner_id is null));
create policy content_insert_owner_or_guest on public.generated_content for insert to authenticated with check (((select auth.uid())=owner_id and guest_id is null) or ((select auth.uid())=guest_id and owner_id is null));
create policy content_update_owner_or_guest on public.generated_content for update to authenticated using ((select auth.uid())=owner_id or ((select auth.uid())=guest_id and owner_id is null)) with check ((select auth.uid())=owner_id or ((select auth.uid())=guest_id and owner_id is null));
create policy content_delete_owner_or_guest on public.generated_content for delete to authenticated using ((select auth.uid())=owner_id or ((select auth.uid())=guest_id and owner_id is null));

create policy templates_select_owner_or_public on public.content_templates for select to authenticated using (is_public or (select auth.uid())=owner_id);
create policy templates_insert_owner on public.content_templates for insert to authenticated with check ((select auth.uid())=owner_id);
create policy templates_update_owner on public.content_templates for update to authenticated using ((select auth.uid())=owner_id) with check ((select auth.uid())=owner_id);
create policy templates_delete_owner on public.content_templates for delete to authenticated using ((select auth.uid())=owner_id);

create policy calendar_select_owner_or_guest on public.calendar_items for select to authenticated using ((select auth.uid())=owner_id or ((select auth.uid())=guest_id and owner_id is null));
create policy calendar_insert_owner_or_guest on public.calendar_items for insert to authenticated with check (((select auth.uid())=owner_id and guest_id is null) or ((select auth.uid())=guest_id and owner_id is null));
create policy calendar_update_owner_or_guest on public.calendar_items for update to authenticated using ((select auth.uid())=owner_id or ((select auth.uid())=guest_id and owner_id is null)) with check ((select auth.uid())=owner_id or ((select auth.uid())=guest_id and owner_id is null));
create policy calendar_delete_owner_or_guest on public.calendar_items for delete to authenticated using ((select auth.uid())=owner_id or ((select auth.uid())=guest_id and owner_id is null));

create policy usage_select_owner_or_guest on public.usage_events for select to authenticated using ((select auth.uid())=owner_id or ((select auth.uid())=guest_id and owner_id is null));

grant select,insert,update,delete on public.profiles,public.workspaces,public.generated_content,public.content_templates,public.calendar_items to authenticated;
grant select on public.usage_events to authenticated;
