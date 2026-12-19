-- Already installed. For a fresh project only.
begin;
create table public.vaults (owner uuid primary key default auth.uid() references auth.users(id) on delete cascade, payload text not null check(length(payload) between 40 and 4000000), rev uuid not null);
alter table public.vaults enable row level security;
revoke all on public.vaults from anon, public;
grant select, insert, update, delete on public.vaults to authenticated;
create policy own_vault on public.vaults for all to authenticated using ((select auth.uid())=owner) with check ((select auth.uid())=owner);
commit;
