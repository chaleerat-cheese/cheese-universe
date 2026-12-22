create table if not exists public.tree_cards (
  id uuid primary key default gen_random_uuid(),
  card_index smallint not null check (card_index between 0 and 3),
  decoration_index smallint not null check (decoration_index between 0 and 3),
  background_index smallint not null check (background_index between 0 and 3),
  message text not null check (char_length(message) between 1 and 280),
  created_at timestamptz not null default now()
);

alter table public.tree_cards enable row level security;

grant select, insert on public.tree_cards to anon;

drop policy if exists "Everyone can see tree cards" on public.tree_cards;
create policy "Everyone can see tree cards"
on public.tree_cards for select to anon
using (true);

drop policy if exists "Visitors can hang cards" on public.tree_cards;
create policy "Visitors can hang cards"
on public.tree_cards for insert to anon
with check (true);

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'tree_cards'
  ) then
    alter publication supabase_realtime add table public.tree_cards;
  end if;
end;
$$;
