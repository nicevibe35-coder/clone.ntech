-- =============================================================================
-- N-Tech: consolidated database setup (schema, functions, triggers, RLS, storage)
--
-- Status: WRITTEN, NOT EXECUTED. Run it on a development Supabase project first.
--
-- Safe to re-run:  yes for everything here. Tables and indexes use IF NOT EXISTS,
--                  functions use CREATE OR REPLACE, policies and triggers are
--                  dropped and recreated, enum types are created inside a guard.
-- NOT safe to re-run casually:
--   * Changing an enum (adding values is fine; removing or renaming is not).
--   * Changing a CHECK constraint on a table that already holds data.
--   * The bootstrap admin block at the end (it only changes one row, but read it).
-- Run order matters: enums -> tables -> functions -> triggers -> RLS -> policies
--                    -> storage -> seed. Keep this order when editing.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Enums (guarded so a re-run does not fail)
-- -----------------------------------------------------------------------------
do $$ begin
  create type public.user_role as enum ('member', 'moderator', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.content_status as enum ('draft', 'published', 'archived');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.project_status as enum ('open', 'closed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.join_status as enum ('pending', 'accepted', 'declined', 'withdrawn');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.report_status as enum ('open', 'resolved', 'dismissed');
exception when duplicate_object then null; end $$;

-- -----------------------------------------------------------------------------
-- 2. Tables
-- -----------------------------------------------------------------------------

-- Profiles: one row per auth user. Created by trigger (section 5), never by the client.
create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  username     text not null,
  display_name text not null,
  bio          text not null default '',
  website      text,
  avatar_path  text,
  role         public.user_role not null default 'member',
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint profiles_username_format check (username ~ '^[a-z0-9_]{3,30}$'),
  constraint profiles_display_name_len check (char_length(display_name) between 1 and 60),
  constraint profiles_bio_len check (char_length(bio) <= 500),
  constraint profiles_website_format check (website is null or website ~* '^https?://[^\s]{1,300}$')
);

-- Usernames are unique regardless of case (the check above forces lowercase too).
create unique index if not exists profiles_username_key on public.profiles (username);

-- Audit log for sensitive administrative actions. Written only by functions.
create table if not exists public.audit_log (
  id          bigint generated always as identity primary key,
  actor_id    uuid references public.profiles (id) on delete set null,
  action      text not null,
  target_type text not null,
  target_id   text not null,
  metadata    jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);
create index if not exists audit_log_created_idx on public.audit_log (created_at desc);
create index if not exists audit_log_actor_idx on public.audit_log (actor_id);

-- Courses: tracks contain lessons; lessons contain exercises.
create table if not exists public.tracks (
  id         uuid primary key default gen_random_uuid(),
  slug       text not null unique,
  title      text not null,
  summary    text not null default '',
  level      text not null default 'beginner',
  position   integer not null default 0,
  status     public.content_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint tracks_slug_format check (slug ~ '^[a-z0-9-]{2,60}$'),
  constraint tracks_title_len check (char_length(title) between 1 and 120),
  constraint tracks_level_check check (level in ('beginner', 'intermediate', 'advanced'))
);

create table if not exists public.lessons (
  id         uuid primary key default gen_random_uuid(),
  track_id   uuid not null references public.tracks (id) on delete cascade,
  slug       text not null,
  title      text not null,
  body_md    text not null default '',
  minutes    integer not null default 5,
  position   integer not null default 0,
  status     public.content_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint lessons_track_slug_key unique (track_id, slug),
  constraint lessons_track_position_key unique (track_id, position) deferrable initially deferred,
  constraint lessons_slug_format check (slug ~ '^[a-z0-9-]{2,80}$'),
  constraint lessons_title_len check (char_length(title) between 1 and 160),
  constraint lessons_body_len check (char_length(body_md) <= 100000),
  constraint lessons_minutes_range check (minutes between 1 and 240)
);
create index if not exists lessons_track_idx on public.lessons (track_id, position);

create table if not exists public.exercises (
  id           uuid primary key default gen_random_uuid(),
  lesson_id    uuid not null references public.lessons (id) on delete cascade,
  title        text not null,
  prompt_md    text not null default '',
  starter_code text not null default '',
  language     text not null,
  practice_check jsonb not null default '{}'::jsonb,
  position     integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint exercises_language_check check (language in ('html', 'css', 'javascript')),
  constraint exercises_starter_len check (char_length(starter_code) <= 20000),
  constraint exercises_title_len check (char_length(title) between 1 and 160)
);
create index if not exists exercises_lesson_idx on public.exercises (lesson_id, position);

-- Answer keys. Clients have NO access (see section 9). Only the server reads this table.
create table if not exists public.exercise_checks (
  exercise_id uuid primary key references public.exercises (id) on delete cascade,
  checks      jsonb not null,
  updated_at  timestamptz not null default now()
);

create table if not exists public.lesson_progress (
  user_id      uuid not null references public.profiles (id) on delete cascade,
  lesson_id    uuid not null references public.lessons (id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);
create index if not exists lesson_progress_lesson_idx on public.lesson_progress (lesson_id);

-- Written only by the server route that runs the checks (service role). Never by the browser.
create table if not exists public.exercise_attempts (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  exercise_id uuid not null references public.exercises (id) on delete cascade,
  passed      boolean not null,
  code        text not null,
  created_at  timestamptz not null default now(),
  constraint exercise_attempts_code_len check (char_length(code) <= 20000)
);
create index if not exists exercise_attempts_user_idx on public.exercise_attempts (user_id, exercise_id, created_at desc);
create index if not exists exercise_attempts_exercise_idx on public.exercise_attempts (exercise_id);

-- Community
create table if not exists public.posts (
  id         uuid primary key default gen_random_uuid(),
  author_id  uuid not null references public.profiles (id) on delete cascade,
  title      text not null default '',
  body       text not null,
  code       text,
  hidden     boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint posts_title_len check (char_length(title) <= 120),
  constraint posts_body_len check (char_length(body) between 1 and 1000),
  constraint posts_code_len check (code is null or char_length(code) <= 3000)
);
alter table public.posts add column if not exists title text not null default '';
do $$ begin
  alter table public.posts add constraint posts_title_len check (char_length(title) <= 120);
exception when duplicate_object then null; end $$;
create index if not exists posts_feed_idx on public.posts (created_at desc) where hidden = false;
create index if not exists posts_author_idx on public.posts (author_id);

create table if not exists public.comments (
  id         uuid primary key default gen_random_uuid(),
  post_id    uuid not null references public.posts (id) on delete cascade,
  author_id  uuid not null references public.profiles (id) on delete cascade,
  body       text not null,
  hidden     boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint comments_body_len check (char_length(body) between 1 and 500)
);
create index if not exists comments_post_idx on public.comments (post_id, created_at);
create index if not exists comments_author_idx on public.comments (author_id);

create table if not exists public.post_likes (
  post_id    uuid not null references public.posts (id) on delete cascade,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
create index if not exists post_likes_user_idx on public.post_likes (user_id);

create table if not exists public.projects (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null references public.profiles (id) on delete cascade,
  title       text not null,
  summary     text not null,
  stack       text[] not null default '{}',
  status      public.project_status not null default 'open',
  hidden      boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint projects_title_len check (char_length(title) between 1 and 120),
  constraint projects_summary_len check (char_length(summary) between 1 and 800),
  constraint projects_stack_size check (cardinality(stack) <= 12)
);
create index if not exists projects_status_idx on public.projects (status, created_at desc) where hidden = false;
create index if not exists projects_owner_idx on public.projects (owner_id);

create table if not exists public.join_requests (
  id         uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  message    text not null default '',
  status     public.join_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint join_requests_project_user_key unique (project_id, user_id),
  constraint join_requests_message_len check (char_length(message) <= 500)
);
create index if not exists join_requests_project_idx on public.join_requests (project_id, status);
create index if not exists join_requests_user_idx on public.join_requests (user_id);

-- Reports target exactly one of: a post, a comment, or a project.
create table if not exists public.reports (
  id          uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.profiles (id) on delete set null,
  post_id     uuid references public.posts (id) on delete cascade,
  comment_id  uuid references public.comments (id) on delete cascade,
  project_id  uuid references public.projects (id) on delete cascade,
  reason      text not null,
  status      public.report_status not null default 'open',
  resolved_by uuid references public.profiles (id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint reports_one_target check (
    (post_id is not null)::int + (comment_id is not null)::int + (project_id is not null)::int = 1
  ),
  constraint reports_reason_len check (char_length(reason) between 1 and 500)
);
create index if not exists reports_status_idx on public.reports (status, created_at);
create index if not exists reports_reporter_idx on public.reports (reporter_id);

-- -----------------------------------------------------------------------------
-- 3. Helper functions (used by policies and triggers)
-- -----------------------------------------------------------------------------

-- Is the signed-in user an admin? SECURITY DEFINER avoids recursion through profiles RLS.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  );
$$;

-- Staff = moderators and admins.
create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role in ('moderator', 'admin')
  );
$$;

-- Is a lesson visible to the public (lesson and its track both published)?
create or replace function public.lesson_is_public(lid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.lessons l
    join public.tracks t on t.id = l.track_id
    where l.id = lid and l.status = 'published' and t.status = 'published'
  );
$$;

-- Is a post visible to the public?
create or replace function public.post_is_visible(pid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.posts p where p.id = pid and p.hidden = false);
$$;

-- -----------------------------------------------------------------------------
-- 4. Member administration (the only path to change a role)
-- -----------------------------------------------------------------------------
create or replace function public.set_member_role(target_id uuid, new_role public.user_role)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor uuid := (select auth.uid());
  old_role public.user_role;
  admin_count integer;
begin
  if not public.is_admin() then
    raise exception 'not authorised' using errcode = '42501';
  end if;

  if target_id = actor and new_role <> 'admin' then
    raise exception 'you cannot remove your own admin role';
  end if;

  select p.role into old_role from public.profiles p where p.id = target_id for update;
  if not found then
    raise exception 'member not found';
  end if;

  if old_role = 'admin' and new_role <> 'admin' then
    select count(*) into admin_count from public.profiles p where p.role = 'admin';
    if admin_count <= 1 then
      raise exception 'cannot remove the last admin';
    end if;
  end if;

  perform set_config('app.allow_role_change', 'on', true);
  update public.profiles set role = new_role where id = target_id;
  perform set_config('app.allow_role_change', 'off', true);

  insert into public.audit_log (actor_id, action, target_type, target_id, metadata)
  values (actor, 'role_change', 'profile', target_id::text,
          jsonb_build_object('from', old_role, 'to', new_role));
end;
$$;

revoke execute on function public.set_member_role(uuid, public.user_role) from public, anon;
grant execute on function public.set_member_role(uuid, public.user_role) to authenticated;

-- -----------------------------------------------------------------------------
-- 5. Triggers
-- -----------------------------------------------------------------------------

-- Generic updated_at maintenance.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- Create the profile for every new auth user. Falls back to a generated username if the
-- requested one is invalid or taken, so sign-up never fails because of a username clash.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested text := lower(coalesce(new.raw_user_meta_data ->> 'username', ''));
  display text := left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), 'New member'), 60);
  generated text := 'user_' || substr(replace(new.id::text, '-', ''), 1, 12);
begin
  begin
    insert into public.profiles (id, username, display_name)
    values (
      new.id,
      case when requested ~ '^[a-z0-9_]{3,30}$' then requested else generated end,
      display
    );
  exception when unique_violation then
    insert into public.profiles (id, username, display_name)
    values (new.id, generated, display)
    on conflict (id) do nothing;
  end;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Profiles: block id changes and direct role changes (roles change only via set_member_role).
create or replace function public.protect_profile_fields()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.id is distinct from old.id then
    raise exception 'profile id cannot change';
  end if;
  if new.role is distinct from old.role
     and coalesce(current_setting('app.allow_role_change', true), '') <> 'on' then
    raise exception 'role changes must go through set_member_role()';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_protect_fields on public.profiles;
create trigger profiles_protect_fields
  before update on public.profiles
  for each row execute function public.protect_profile_fields();

-- Posts and comments: only staff may change "hidden"; the author cannot change authorship.
create or replace function public.protect_authored_content()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.author_id is distinct from old.author_id then
    raise exception 'author cannot change';
  end if;
  if new.hidden is distinct from old.hidden then
    if not public.is_staff() then
      raise exception 'only staff can hide content';
    end if;
    insert into public.audit_log (actor_id, action, target_type, target_id, metadata)
    values ((select auth.uid()), case when new.hidden then 'hide' else 'unhide' end,
            tg_table_name, new.id::text, '{}'::jsonb);
  end if;
  return new;
end;
$$;

-- Projects: owner cannot change; only staff may hide.
create or replace function public.protect_project()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.owner_id is distinct from old.owner_id then
    raise exception 'project owner cannot change';
  end if;
  if new.hidden is distinct from old.hidden then
    if not public.is_staff() then
      raise exception 'only staff can hide content';
    end if;
    insert into public.audit_log (actor_id, action, target_type, target_id, metadata)
    values ((select auth.uid()), case when new.hidden then 'hide' else 'unhide' end,
            'projects', new.id::text, '{}'::jsonb);
  end if;
  return new;
end;
$$;

-- Attach updated_at triggers.
drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists tracks_set_updated_at on public.tracks;
create trigger tracks_set_updated_at before update on public.tracks
  for each row execute function public.set_updated_at();

drop trigger if exists lessons_set_updated_at on public.lessons;
create trigger lessons_set_updated_at before update on public.lessons
  for each row execute function public.set_updated_at();

drop trigger if exists exercises_set_updated_at on public.exercises;
create trigger exercises_set_updated_at before update on public.exercises
  for each row execute function public.set_updated_at();

drop trigger if exists exercise_checks_set_updated_at on public.exercise_checks;
create trigger exercise_checks_set_updated_at before update on public.exercise_checks
  for each row execute function public.set_updated_at();

drop trigger if exists posts_set_updated_at on public.posts;
create trigger posts_set_updated_at before update on public.posts
  for each row execute function public.set_updated_at();

drop trigger if exists posts_protect_content on public.posts;
create trigger posts_protect_content before update on public.posts
  for each row execute function public.protect_authored_content();

drop trigger if exists comments_set_updated_at on public.comments;
create trigger comments_set_updated_at before update on public.comments
  for each row execute function public.set_updated_at();

drop trigger if exists comments_protect_content on public.comments;
create trigger comments_protect_content before update on public.comments
  for each row execute function public.protect_authored_content();

drop trigger if exists projects_set_updated_at on public.projects;
create trigger projects_set_updated_at before update on public.projects
  for each row execute function public.set_updated_at();

drop trigger if exists projects_protect on public.projects;
create trigger projects_protect before update on public.projects
  for each row execute function public.protect_project();

drop trigger if exists join_requests_set_updated_at on public.join_requests;
create trigger join_requests_set_updated_at before update on public.join_requests
  for each row execute function public.set_updated_at();

drop trigger if exists reports_set_updated_at on public.reports;
create trigger reports_set_updated_at before update on public.reports
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 6. Enable Row Level Security on every public table
-- -----------------------------------------------------------------------------
alter table public.profiles          enable row level security;
alter table public.audit_log         enable row level security;
alter table public.tracks            enable row level security;
alter table public.lessons           enable row level security;
alter table public.exercises         enable row level security;
alter table public.exercise_checks   enable row level security;
alter table public.lesson_progress   enable row level security;
alter table public.exercise_attempts enable row level security;
alter table public.posts             enable row level security;
alter table public.comments          enable row level security;
alter table public.post_likes        enable row level security;
alter table public.projects          enable row level security;
alter table public.join_requests     enable row level security;
alter table public.reports           enable row level security;

-- Belt and braces: remove write privileges that policies should never need.
revoke all on public.exercise_checks from anon, authenticated;
revoke insert, update, delete on public.audit_log from anon, authenticated;
revoke insert, update, delete on public.exercise_attempts from anon, authenticated;

-- -----------------------------------------------------------------------------
-- 7. Policies (drop then create, so re-runs are safe)
-- -----------------------------------------------------------------------------

-- profiles: public read of public fields; owner may update own row (role is locked by trigger).
drop policy if exists profiles_select_all on public.profiles;
create policy profiles_select_all on public.profiles
  for select to anon, authenticated using (true);

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- audit_log: admins read; nobody writes directly.
drop policy if exists audit_log_admin_select on public.audit_log;
create policy audit_log_admin_select on public.audit_log
  for select to authenticated using (public.is_admin());

-- tracks: published or admin; admins write.
drop policy if exists tracks_select on public.tracks;
create policy tracks_select on public.tracks
  for select to anon, authenticated
  using (status = 'published' or public.is_admin());

drop policy if exists tracks_admin_write on public.tracks;
create policy tracks_admin_write on public.tracks
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- lessons: visible when lesson and track are published; admins see and write everything.
drop policy if exists lessons_select on public.lessons;
create policy lessons_select on public.lessons
  for select to anon, authenticated
  using (public.lesson_is_public(id) or public.is_admin());

drop policy if exists lessons_admin_write on public.lessons;
create policy lessons_admin_write on public.lessons
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- exercises: visible with their lesson; admins write.
drop policy if exists exercises_select on public.exercises;
create policy exercises_select on public.exercises
  for select to anon, authenticated
  using (public.lesson_is_public(lesson_id) or public.is_admin());

drop policy if exists exercises_admin_write on public.exercises;
create policy exercises_admin_write on public.exercises
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- exercise_checks: no policies at all. RLS is on, so clients get nothing.
-- The server reads this table with the service role.

-- lesson_progress: a user sees, adds and removes only their own completions, on public lessons.
drop policy if exists lesson_progress_select_own on public.lesson_progress;
create policy lesson_progress_select_own on public.lesson_progress
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists lesson_progress_insert_own on public.lesson_progress;
create policy lesson_progress_insert_own on public.lesson_progress
  for insert to authenticated
  with check ((select auth.uid()) = user_id and public.lesson_is_public(lesson_id));

drop policy if exists lesson_progress_delete_own on public.lesson_progress;
create policy lesson_progress_delete_own on public.lesson_progress
  for delete to authenticated using ((select auth.uid()) = user_id);

-- exercise_attempts: read own only. Writes happen server-side (service role).
drop policy if exists exercise_attempts_select_own on public.exercise_attempts;
create policy exercise_attempts_select_own on public.exercise_attempts
  for select to authenticated using ((select auth.uid()) = user_id);

-- posts: visible unless hidden; authors manage their own; staff can moderate.
drop policy if exists posts_select on public.posts;
create policy posts_select on public.posts
  for select to anon, authenticated
  using (hidden = false or (select auth.uid()) = author_id or public.is_staff());

drop policy if exists posts_insert_own on public.posts;
create policy posts_insert_own on public.posts
  for insert to authenticated
  with check ((select auth.uid()) = author_id and hidden = false);

drop policy if exists posts_update_own on public.posts;
create policy posts_update_own on public.posts
  for update to authenticated
  using ((select auth.uid()) = author_id or public.is_staff())
  with check ((select auth.uid()) = author_id or public.is_staff());

drop policy if exists posts_delete_own on public.posts;
create policy posts_delete_own on public.posts
  for delete to authenticated
  using ((select auth.uid()) = author_id or public.is_staff());

-- comments: same shape as posts, and only on visible posts.
drop policy if exists comments_select on public.comments;
create policy comments_select on public.comments
  for select to anon, authenticated
  using (hidden = false or (select auth.uid()) = author_id or public.is_staff());

drop policy if exists comments_insert_own on public.comments;
create policy comments_insert_own on public.comments
  for insert to authenticated
  with check (
    (select auth.uid()) = author_id
    and hidden = false
    and public.post_is_visible(post_id)
  );

drop policy if exists comments_update_own on public.comments;
create policy comments_update_own on public.comments
  for update to authenticated
  using ((select auth.uid()) = author_id or public.is_staff())
  with check ((select auth.uid()) = author_id or public.is_staff());

drop policy if exists comments_delete_own on public.comments;
create policy comments_delete_own on public.comments
  for delete to authenticated
  using ((select auth.uid()) = author_id or public.is_staff());

-- post_likes: counts are public; users like and unlike only as themselves.
drop policy if exists post_likes_select on public.post_likes;
create policy post_likes_select on public.post_likes
  for select to anon, authenticated using (true);

drop policy if exists post_likes_insert_own on public.post_likes;
create policy post_likes_insert_own on public.post_likes
  for insert to authenticated
  with check ((select auth.uid()) = user_id and public.post_is_visible(post_id));

drop policy if exists post_likes_delete_own on public.post_likes;
create policy post_likes_delete_own on public.post_likes
  for delete to authenticated using ((select auth.uid()) = user_id);

-- projects: visible unless hidden; owners manage their own; staff can edit or hide.
drop policy if exists projects_select on public.projects;
create policy projects_select on public.projects
  for select to anon, authenticated
  using (hidden = false or (select auth.uid()) = owner_id or public.is_staff());

drop policy if exists projects_insert_own on public.projects;
create policy projects_insert_own on public.projects
  for insert to authenticated
  with check ((select auth.uid()) = owner_id and hidden = false);

drop policy if exists projects_update on public.projects;
create policy projects_update on public.projects
  for update to authenticated
  using ((select auth.uid()) = owner_id or public.is_staff())
  with check ((select auth.uid()) = owner_id or public.is_staff());

drop policy if exists projects_delete on public.projects;
create policy projects_delete on public.projects
  for delete to authenticated
  using ((select auth.uid()) = owner_id or public.is_staff());

-- join_requests: requester and project owner see the request; requester creates
-- it for an open project they do not own; owner accepts or declines; requester may withdraw.
drop policy if exists join_requests_select on public.join_requests;
create policy join_requests_select on public.join_requests
  for select to authenticated
  using (
    (select auth.uid()) = user_id
    or exists (select 1 from public.projects p
               where p.id = project_id and p.owner_id = (select auth.uid()))
    or public.is_staff()
  );

drop policy if exists join_requests_insert_own on public.join_requests;
create policy join_requests_insert_own on public.join_requests
  for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and status = 'pending'
    and exists (
      select 1 from public.projects p
      where p.id = project_id
        and p.status = 'open'
        and p.hidden = false
        and p.owner_id <> (select auth.uid())
    )
  );

drop policy if exists join_requests_owner_update on public.join_requests;
create policy join_requests_owner_update on public.join_requests
  for update to authenticated
  using (exists (select 1 from public.projects p
                 where p.id = project_id and p.owner_id = (select auth.uid())))
  with check (exists (select 1 from public.projects p
                      where p.id = project_id and p.owner_id = (select auth.uid())));

drop policy if exists join_requests_withdraw_own on public.join_requests;
create policy join_requests_withdraw_own on public.join_requests
  for delete to authenticated using ((select auth.uid()) = user_id);

-- reports: anyone signed in may report; reporters see their own; staff see and resolve all.
drop policy if exists reports_select on public.reports;
create policy reports_select on public.reports
  for select to authenticated
  using ((select auth.uid()) = reporter_id or public.is_staff());

drop policy if exists reports_insert_own on public.reports;
create policy reports_insert_own on public.reports
  for insert to authenticated
  with check ((select auth.uid()) = reporter_id and status = 'open');

drop policy if exists reports_staff_update on public.reports;
create policy reports_staff_update on public.reports
  for update to authenticated
  using (public.is_staff()) with check (public.is_staff());

drop policy if exists reports_staff_delete on public.reports;
create policy reports_staff_delete on public.reports
  for delete to authenticated using (public.is_staff());

-- -----------------------------------------------------------------------------
-- 8. Storage: avatar bucket (public read, owner-folder writes, size and type limits)
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists avatars_select on storage.objects;
create policy avatars_select on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'avatars');

drop policy if exists avatars_insert_own on storage.objects;
create policy avatars_insert_own on storage.objects
  for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists avatars_update_own on storage.objects;
create policy avatars_update_own on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists avatars_delete_own on storage.objects;
create policy avatars_delete_own on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- -----------------------------------------------------------------------------
-- 9. Seed data: starter course content (idempotent; replace or extend in the admin area)
-- -----------------------------------------------------------------------------
insert into public.tracks (slug, title, summary, level, position, status) values
  ('html-css', 'HTML and CSS', 'Build the structure and style of a web page.', 'beginner', 1, 'published'),
  ('javascript', 'JavaScript basics', 'Values, functions and output in the browser.', 'beginner', 2, 'published'),
  ('git-github', 'Git and GitHub', 'Track changes to your work and share it.', 'beginner', 3, 'published')
on conflict (slug) do nothing;

insert into public.lessons (track_id, slug, title, body_md, minutes, position, status)
select t.id, v.slug, v.title, v.body, v.minutes, v.position, 'published'
from public.tracks t
join (values
  ('html-css', 'page-structure', 'The structure of a page', $b$An HTML document starts with a doctype, then an html element containing a head (metadata, title) and a body (what people see).

Headings use h1 to h6. Use one h1 per page for the main title.$b$, 10, 1),
  ('html-css', 'styling-with-css', 'Styling with CSS', $b$CSS selects elements and sets properties on them. A rule has a selector, then declarations in braces.

For example, a rule for paragraphs sets the colour of every p element. Keep colours readable: dark text on a light background.$b$, 10, 2),
  ('javascript', 'values-and-output', 'Values and output', $b$Use const for values that do not change and let for values that do. console.log prints a value to the browser console.

Template text can be written with backticks and ${...} placeholders.$b$, 10, 1),
  ('javascript', 'functions', 'Functions', $b$A function groups code under a name. It takes inputs (parameters) and returns a result with return.

Call a function by writing its name and brackets, for example double(5).$b$, 10, 2),
  ('git-github', 'first-commit', 'Your first commit', $b$Git records snapshots of your files called commits. Stage the changes you want with git add, then save them with git commit -m "message".

GitHub hosts a copy of your repository so others can see it. Never commit passwords or keys.$b$, 8, 1)
) as v(track_slug, slug, title, body, minutes, position) on v.track_slug = t.slug
on conflict (track_id, slug) do nothing;

insert into public.exercises (lesson_id, title, prompt_md, starter_code, language, position, practice_check)
select l.id, v.title, v.prompt, v.starter, v.lang, v.position, v.chk::jsonb
from public.lessons l
join public.tracks t on t.id = l.track_id
join (values
  ('html-css', 'page-structure', 'Add a heading', 'Add an h1 element whose text includes Hello.',
   '<!doctype html>
<html lang="en">
<head><title>My page</title></head>
<body>
  <!-- add your h1 here -->
</body>
</html>', 'html', 1,
   '{"kind":"html_contains","selector":"h1","text":"Hello"}'),
  ('html-css', 'styling-with-css', 'Colour a paragraph', 'Write a CSS rule that sets the colour of p elements to black.',
   'p {
  /* add your declaration here */
}', 'css', 1,
   '{"kind":"css_rule","selector":"p","property":"color","value":"black"}'),
  ('javascript', 'values-and-output', 'Log a greeting', 'Log exactly: Hello, N-Tech',
   'const name = "N-Tech";
// log the greeting using the name variable', 'javascript', 1,
   '{"kind":"js_output","expected":"Hello, N-Tech"}'),
  ('javascript', 'functions', 'Double a number', 'Write double so that it returns n times 2. The program should print 10.',
   'function double(n) {
  // return n * 2
}

console.log(double(5));', 'javascript', 1,
   '{"kind":"js_output","expected":"10"}')
) as v(track_slug, lesson_slug, title, prompt, starter, lang, position, chk)
  on v.track_slug = t.slug and v.lesson_slug = l.slug
where not exists (select 1 from public.exercises e where e.lesson_id = l.id and e.title = v.title);

-- -----------------------------------------------------------------------------
-- 10. Bootstrap the first admin (run MANUALLY, once, in the SQL editor, then delete)
--
-- begin;
--   select set_config('app.allow_role_change', 'on', true);
--   update public.profiles set role = 'admin' where username = 'your_username';
-- commit;
--
-- Nothing in this file promotes anyone automatically.
--
-- Refresh PostgREST's table cache so newly created tables are available to the app.
notify pgrst, 'reload schema';
-- =============================================================================
