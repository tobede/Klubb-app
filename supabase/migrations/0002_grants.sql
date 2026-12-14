-- Ge inloggade användare tillgång till tabellerna via appen.
-- Nyare Supabase-projekt ger inte detta automatiskt. Vad var och en
-- faktiskt får göra styrs fortfarande av reglerna (RLS) i 0001_init.sql.
grant usage on schema public to authenticated;
grant select, insert, update, delete
  on public.profiles, public.routes, public.activities, public.signups, public.news
  to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.my_role(), public.is_leader(), public.is_admin() to authenticated;
