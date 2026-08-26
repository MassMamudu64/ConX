create extension if not exists pgcrypto;

create table if not exists public."Circles" (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public."Users" (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  school text not null,
  career_interest text not null,
  open_to_mentorship boolean not null default false,
  circle_id uuid references public."Circles" (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public."MentorshipRequests" (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid not null references public."Circles" (id) on delete cascade,
  user_id uuid not null references public."Users" (id) on delete cascade,
  parent_request_id uuid references public."MentorshipRequests" (id) on delete cascade,
  body text not null check (length(trim(body)) > 0 and length(body) <= 2000),
  created_at timestamptz not null default now(),
  constraint mentorship_parent_not_self check (parent_request_id is null or parent_request_id <> id)
);

create index if not exists mentorship_requests_circle_parent_idx
  on public."MentorshipRequests" (circle_id, parent_request_id, created_at);

create index if not exists users_circle_idx
  on public."Users" (circle_id);

insert into public."Circles" (name)
values ('Engineering'), ('Medicine'), ('Business'), ('Law')
on conflict (name) do nothing;

alter table public."Circles" enable row level security;
alter table public."Users" enable row level security;
alter table public."MentorshipRequests" enable row level security;

drop policy if exists "Authenticated students can read circles" on public."Circles";
create policy "Authenticated students can read circles"
  on public."Circles"
  for select
  to authenticated
  using (true);

drop policy if exists "Authenticated students can read profiles" on public."Users";
create policy "Authenticated students can read profiles"
  on public."Users"
  for select
  to authenticated
  using (true);

drop policy if exists "Students can create their profile" on public."Users";
create policy "Students can create their profile"
  on public."Users"
  for insert
  to authenticated
  with check (id = auth.uid());

drop policy if exists "Students can update their profile" on public."Users";
create policy "Students can update their profile"
  on public."Users"
  for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

drop policy if exists "Authenticated students can read mentorship requests" on public."MentorshipRequests";
create policy "Authenticated students can read mentorship requests"
  on public."MentorshipRequests"
  for select
  to authenticated
  using (true);

drop policy if exists "Circle members can post mentorship requests" on public."MentorshipRequests";
create policy "Circle members can post mentorship requests"
  on public."MentorshipRequests"
  for insert
  to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1
      from public."Users" u
      where u.id = auth.uid()
        and u.circle_id = "MentorshipRequests".circle_id
    )
  );

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'MentorshipRequests'
  ) then
    execute 'alter publication supabase_realtime add table public."MentorshipRequests"';
  end if;
end
$$;

notify pgrst, 'reload schema';
