-- Klubbapp: tabeller, behörigheter och lagring.
-- Kör hela filen i Supabase: SQL Editor -> New query -> klistra in -> Run.

-- ---------------------------------------------------------------
-- Profiler (en rad per inloggad användare)
-- ---------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  role text not null default 'member' check (role in ('member', 'leader', 'admin')),
  default_group text,
  avatar_url text,
  created_at timestamptz not null default now()
);

-- Skapa profil automatiskt när någon loggar in första gången.
-- Den allra första användaren blir admin.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name, role)
  values (
    new.id,
    coalesce(split_part(new.email, '@', 1), ''),
    case when exists (select 1 from public.profiles) then 'member' else 'admin' end
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Hjälpfunktioner för behörighet
create function public.my_role()
returns text
language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid() $$;

create function public.is_leader()
returns boolean
language sql stable security definer set search_path = public
as $$ select coalesce(public.my_role() in ('leader', 'admin'), false) $$;

create function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$ select coalesce(public.my_role() = 'admin', false) $$;

-- Vanliga medlemmar får inte ändra sin egen roll
create function public.protect_role()
returns trigger
language plpgsql
as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    raise exception 'Bara admin kan ändra roller';
  end if;
  return new;
end;
$$;

create trigger profiles_protect_role
  before update on public.profiles
  for each row execute function public.protect_role();

-- ---------------------------------------------------------------
-- Rundor (klubbens rutter att välja bland)
-- ---------------------------------------------------------------
create table public.routes (
  id bigint generated always as identity primary key,
  category text not null default '',
  name text not null,
  km numeric,
  direction text,
  url text not null
);

-- ---------------------------------------------------------------
-- Aktiviteter (pass, lopp, möten)
-- ---------------------------------------------------------------
create table public.activities (
  id uuid primary key default gen_random_uuid(),
  type text not null default 'Klubbrunda' check (type in ('Klubbrunda', 'Träning', 'Lopp', 'Möte')),
  title text not null,
  starts_at timestamptz not null,
  place text not null default '',
  description text not null default '',
  route_id bigint references public.routes (id) on delete set null,
  pace_groups text[] not null default '{}',
  created_by uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index activities_starts_at_idx on public.activities (starts_at);

-- ---------------------------------------------------------------
-- Anmälningar
-- ---------------------------------------------------------------
create table public.signups (
  activity_id uuid not null references public.activities (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade default auth.uid(),
  status text not null check (status in ('yes', 'no')),
  pace_group text,
  updated_at timestamptz not null default now(),
  primary key (activity_id, user_id)
);

-- ---------------------------------------------------------------
-- Nyheter
-- ---------------------------------------------------------------
create table public.news (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null default '',
  author_id uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- Behörigheter (Row Level Security)
-- ---------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.routes enable row level security;
alter table public.activities enable row level security;
alter table public.signups enable row level security;
alter table public.news enable row level security;

-- Alla inloggade ser medlemslistan, var och en ändrar sin egen profil, admin ändrar alla
create policy "profiles: läsa" on public.profiles for select to authenticated using (true);
create policy "profiles: ändra egen" on public.profiles for update to authenticated
  using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());

-- Rundor: alla läser, admin underhåller
create policy "routes: läsa" on public.routes for select to authenticated using (true);
create policy "routes: admin" on public.routes for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Aktiviteter: alla läser, ledare och admin skapar och ändrar
create policy "activities: läsa" on public.activities for select to authenticated using (true);
create policy "activities: skapa" on public.activities for insert to authenticated with check (public.is_leader());
create policy "activities: ändra" on public.activities for update to authenticated
  using (public.is_leader()) with check (public.is_leader());
create policy "activities: ta bort" on public.activities for delete to authenticated using (public.is_leader());

-- Anmälningar: alla ser vem som kommer, var och en svarar för sig själv
create policy "signups: läsa" on public.signups for select to authenticated using (true);
create policy "signups: svara" on public.signups for insert to authenticated with check (user_id = auth.uid());
create policy "signups: ändra svar" on public.signups for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "signups: ta bort svar" on public.signups for delete to authenticated using (user_id = auth.uid());

-- Nyheter: alla läser, ledare och admin skriver, författaren eller admin tar bort
create policy "news: läsa" on public.news for select to authenticated using (true);
create policy "news: skriva" on public.news for insert to authenticated with check (public.is_leader());
create policy "news: ta bort" on public.news for delete to authenticated
  using (author_id = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------
-- Profilbilder (Storage)
-- ---------------------------------------------------------------
insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true)
on conflict (id) do nothing;

create policy "avatars: läsa" on storage.objects for select using (bucket_id = 'avatars');
create policy "avatars: ladda upp egen" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars: ändra egen" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
