-- THE WORLD IS WISHING — Supabase schema
-- Run once in Supabase Dashboard → SQL Editor.

create table if not exists public.claims (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 40),
  country text not null check (char_length(country) between 1 and 40),
  city text not null check (char_length(city) between 1 and 40),
  wish text not null check (char_length(wish) between 1 and 180),
  x int not null check (x between 0 and 119),
  y int not null check (y between 0 and 119),
  size int not null check (size in (1,2,3)),
  color text not null check (color ~ '^#[0-9A-Fa-f]{6}$'),
  created_at timestamptz not null default now()
);

-- Atomic no-overlap: expand each claim into cells; a cell can be owned once.
create table if not exists public.cells (
  cell_x int not null check (cell_x between 0 and 119),
  cell_y int not null check (cell_y between 0 and 119),
  claim_id uuid not null references public.claims(id) on delete cascade,
  primary key (cell_x, cell_y)
);

create or replace function public.expand_cells() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.cells(cell_x, cell_y, claim_id)
  select new.x + dx, new.y + dy, new.id
  from generate_series(0, new.size - 1) dx
  cross join generate_series(0, new.size - 1) dy;
  return new;
end $$;

drop trigger if exists claims_expand on public.claims;
create trigger claims_expand after insert on public.claims
for each row execute function public.expand_cells();
-- If any cell is taken, the insert above violates the PK and the whole
-- claim transaction rolls back. Two people can never own the same pixel.

alter table public.claims enable row level security;
alter table public.cells enable row level security;

drop policy if exists "anyone can read wishes" on public.claims;
create policy "anyone can read wishes" on public.claims
  for select using (true);

drop policy if exists "anyone can pin a wish" on public.claims;
create policy "anyone can pin a wish" on public.claims
  for insert with check (
    wish !~* 'https?://|www\.'
    and x + size <= 120 and y + size <= 120
  );
-- No update/delete policies: wishes are permanent, nobody can edit another's.

drop policy if exists "anyone can read cells" on public.cells;
create policy "anyone can read cells" on public.cells
  for select using (true);
-- cells are written only by the security-definer trigger.
