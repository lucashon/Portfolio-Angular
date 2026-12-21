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

-- Permissões da API (projetos novos não expõem tabelas automaticamente).
-- As políticas RLS continuam decidindo QUEM pode fazer o quê.
grant usage on schema public to anon, authenticated;
grant select on public.content to anon, authenticated;
grant insert, update, delete on public.content to authenticated;
grant select on public.admins to authenticated;

-- content: qualquer visitante lê, só admin escreve
drop policy if exists "content: leitura pública" on public.content;
create policy "content: leitura pública" on public.content
  for select using (true);

drop policy if exists "content: admin escreve" on public.content;
create policy "content: admin escreve" on public.content
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- admins: sem políticas de insert/update/delete = ninguém altera pela API (só pelo painel do Supabase)
revoke insert, update, delete on public.admins from anon, authenticated;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- admins: cada usuário só enxerga a própria linha (para o app saber se é admin)
drop policy if exists "admins: vê a si mesmo" on public.admins;
create policy "admins: vê a si mesmo" on public.admins
  for select to authenticated
  using (user_id = auth.uid());

-- ---------------------------------------------------------------------
-- Storage: bucket público para imagens e CV
-- ---------------------------------------------------------------------
-- só imagens e PDF, até 5 MB
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio', 'portfolio', true, 5242880,
        array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml', 'application/pdf'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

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
-- Login por nome de usuário: o admin pode entrar com "usuario" em vez do e-mail.
-- A função só encontra usuários que estão em `admins` e devolve apenas o e-mail.
-- ---------------------------------------------------------------------
alter table public.admins add column if not exists username text unique;

create or replace function public.login_email(p_username text)
returns text
language sql
stable
security definer
set search_path = public, auth
as $$
  select u.email
  from public.admins a
  join auth.users u on u.id = a.user_id
  where a.username is not null
    and lower(a.username) = lower(trim(p_username))
  limit 1;
$$;

revoke execute on function public.login_email(text) from public;
grant execute on function public.login_email(text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- DEPOIS de criar seu usuário em Authentication → Users → Add user,
-- rode a linha abaixo trocando pelo seu e-mail:
--
-- insert into public.admins (user_id, username)
-- select id, 'SEU_USUARIO' from auth.users where email = 'SEU_EMAIL_AQUI';
-- ---------------------------------------------------------------------
