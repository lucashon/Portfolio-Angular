-- =====================================================================
-- Portfólio · esquema do Supabase
-- Rode tudo no SQL Editor do Supabase (uma vez).
-- =====================================================================

-- Conteúdo do site: uma linha por seção ('profile', 'projects', ...)
create table if not exists public.content (
  id         text primary key check (id in ('profile', 'skills', 'experiences', 'education', 'projects')),
  data       jsonb not null,
  updated_at timestamptz not null default now()
);

-- Quem pode editar. Só quem estiver aqui consegue gravar.
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

alter table public.content enable row level security;
alter table public.admins  enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- content: qualquer visitante lê, só admin escreve
drop policy if exists "content: leitura pública" on public.content;
create policy "content: leitura pública" on public.content
  for select using (true);

drop policy if exists "content: admin escreve" on public.content;
create policy "content: admin escreve" on public.content
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- admins: cada usuário só enxerga a própria linha (para o app saber se é admin)
drop policy if exists "admins: vê a si mesmo" on public.admins;
create policy "admins: vê a si mesmo" on public.admins
  for select to authenticated
  using (user_id = auth.uid());

-- ---------------------------------------------------------------------
-- Storage: bucket público para imagens e CV
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('portfolio', 'portfolio', true)
on conflict (id) do nothing;

drop policy if exists "portfolio: admin envia" on storage.objects;
create policy "portfolio: admin envia" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'portfolio' and public.is_admin());

drop policy if exists "portfolio: admin altera" on storage.objects;
create policy "portfolio: admin altera" on storage.objects
  for update to authenticated
  using (bucket_id = 'portfolio' and public.is_admin());

drop policy if exists "portfolio: admin remove" on storage.objects;
create policy "portfolio: admin remove" on storage.objects
  for delete to authenticated
  using (bucket_id = 'portfolio' and public.is_admin());

-- ---------------------------------------------------------------------
-- DEPOIS de criar seu usuário em Authentication → Users → Add user,
-- rode a linha abaixo trocando pelo seu e-mail:
--
-- insert into public.admins (user_id)
-- select id from auth.users where email = 'SEU_EMAIL_AQUI';
-- ---------------------------------------------------------------------
