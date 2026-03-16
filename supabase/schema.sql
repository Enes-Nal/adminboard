create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null,
  avatar_url text,
  role text not null default 'guest' check (role in ('admin', 'manager', 'member', 'guest')),
  status text not null default 'active' check (status in ('active', 'inactive')),
  department_id uuid,
  created_at timestamptz not null default now()
);

create table if not exists public.departments (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  color text not null default '#111827',
  description text,
  manager_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.profiles
  add constraint profiles_department_id_fkey
  foreign key (department_id) references public.departments (id) on delete set null;

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  color text not null default '#111827',
  department_id uuid references public.departments (id) on delete set null,
  owner_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'active' check (status in ('active', 'completed', 'on-hold')),
  progress integer not null default 0 check (progress >= 0 and progress <= 100),
  due_date date,
  created_at timestamptz not null default now()
);

create table if not exists public.project_members (
  project_id uuid not null references public.projects (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  primary key (project_id, user_id)
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  status text not null default 'todo' check (status in ('todo', 'in-progress', 'review', 'done')),
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high', 'urgent')),
  due_date date,
  assignee_id uuid references public.profiles (id) on delete set null,
  project_id uuid not null references public.projects (id) on delete cascade,
  creator_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.task_comments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  text text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  storage_path text not null unique,
  size_bytes bigint not null default 0,
  mime_type text,
  uploader_id uuid not null references public.profiles (id) on delete cascade,
  project_id uuid references public.projects (id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  message text not null,
  type text not null default 'system' check (type in ('task', 'project', 'comment', 'system', 'document')),
  link text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.activity_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references public.profiles (id) on delete cascade,
  entity_type text not null,
  entity_id text,
  action text not null,
  summary text not null,
  link text,
  created_at timestamptz not null default now()
);

create table if not exists public.workspace_settings (
  id uuid primary key default gen_random_uuid(),
  workspace_name text not null default 'Internal HQ',
  workspace_url_slug text not null default 'internal-hq',
  allow_public_profiles boolean not null default true,
  email_notifications boolean not null default true,
  push_notifications boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.workspace_settings (workspace_name, workspace_url_slug)
select 'Internal HQ', 'internal-hq'
where not exists (select 1 from public.workspace_settings);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, avatar_url, role, status)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    new.email,
    null,
    case
      when not exists (select 1 from public.profiles)
        then 'admin'
      else 'guest'
    end,
    'active'
  )
  on conflict (id) do update
  set
    full_name = excluded.full_name,
    email = excluded.email;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists tasks_touch_updated_at on public.tasks;
create trigger tasks_touch_updated_at
  before update on public.tasks
  for each row execute procedure public.touch_updated_at();

drop trigger if exists workspace_settings_touch_updated_at on public.workspace_settings;
create trigger workspace_settings_touch_updated_at
  before update on public.workspace_settings
  for each row execute procedure public.touch_updated_at();

alter table public.profiles enable row level security;
alter table public.departments enable row level security;
alter table public.projects enable row level security;
alter table public.project_members enable row level security;
alter table public.tasks enable row level security;
alter table public.task_comments enable row level security;
alter table public.documents enable row level security;
alter table public.notifications enable row level security;
alter table public.activity_log enable row level security;
alter table public.workspace_settings enable row level security;

create policy "authenticated can read profiles" on public.profiles
  for select to authenticated using (true);
create policy "users can upsert own profile" on public.profiles
  for all to authenticated using (auth.uid() = id) with check (auth.uid() = id);

create policy "authenticated can manage departments" on public.departments
  for all to authenticated using (true) with check (true);

create policy "authenticated can manage projects" on public.projects
  for all to authenticated using (true) with check (true);

create policy "authenticated can manage project members" on public.project_members
  for all to authenticated using (true) with check (true);

create policy "authenticated can manage tasks" on public.tasks
  for all to authenticated using (true) with check (true);

create policy "authenticated can manage task comments" on public.task_comments
  for all to authenticated using (true) with check (true);

create policy "authenticated can manage documents" on public.documents
  for all to authenticated using (true) with check (true);

create policy "users can read own notifications" on public.notifications
  for select to authenticated using (auth.uid() = user_id);
create policy "users can update own notifications" on public.notifications
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "authenticated can insert notifications" on public.notifications
  for insert to authenticated with check (true);

create policy "authenticated can read activity" on public.activity_log
  for select to authenticated using (true);
create policy "authenticated can insert activity" on public.activity_log
  for insert to authenticated with check (auth.uid() = actor_id);
create policy "workspace owner can delete activity" on public.activity_log
  for delete to authenticated
  using (
    exists (
      select 1
      from public.profiles
      where profiles.id = auth.uid()
        and profiles.role = 'admin'
    )
  );

create policy "authenticated can manage workspace settings" on public.workspace_settings
  for all to authenticated using (true) with check (true);

insert into storage.buckets (id, name, public)
values ('documents', 'documents', true)
on conflict (id) do nothing;

create policy "authenticated can upload documents" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'documents');

create policy "authenticated can read documents" on storage.objects
  for select to authenticated
  using (bucket_id = 'documents');

create policy "authenticated can delete documents" on storage.objects
  for delete to authenticated
  using (bucket_id = 'documents');
