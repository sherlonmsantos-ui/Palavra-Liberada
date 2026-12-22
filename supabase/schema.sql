-- Palavra liberada: tabelas de contas e progresso
-- Cole este script inteiro no Supabase: SQL Editor > New query > Run.
-- Pode rodar de novo sem problema (usa "if not exists" e recria as regras).

-- 1. Perfil de cada pessoa (nome que aparece no app)
create table if not exists public.perfis (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text,
  criado_em timestamptz not null default now()
);

-- 2. Progresso de cada pessoa: lidos, favoritos, plano, tempo, sentimentos, quiz e preferências
create table if not exists public.progresso (
  user_id uuid primary key references auth.users (id) on delete cascade,
  dados jsonb not null default '{}'::jsonb,
  atualizado_em timestamptz not null default now()
);

-- 3. Segurança: cada pessoa só vê e altera os próprios dados
alter table public.perfis enable row level security;
alter table public.progresso enable row level security;

drop policy if exists "perfil: ver o proprio" on public.perfis;
drop policy if exists "perfil: criar o proprio" on public.perfis;
drop policy if exists "perfil: alterar o proprio" on public.perfis;
create policy "perfil: ver o proprio" on public.perfis for select to authenticated using ((select auth.uid()) = id);
create policy "perfil: criar o proprio" on public.perfis for insert to authenticated with check ((select auth.uid()) = id);
create policy "perfil: alterar o proprio" on public.perfis for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

drop policy if exists "progresso: ver o proprio" on public.progresso;
drop policy if exists "progresso: criar o proprio" on public.progresso;
drop policy if exists "progresso: alterar o proprio" on public.progresso;
drop policy if exists "progresso: apagar o proprio" on public.progresso;
create policy "progresso: ver o proprio" on public.progresso for select to authenticated using ((select auth.uid()) = user_id);
create policy "progresso: criar o proprio" on public.progresso for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "progresso: alterar o proprio" on public.progresso for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "progresso: apagar o proprio" on public.progresso for delete to authenticated using ((select auth.uid()) = user_id);

-- 4. Data da última alteração
create or replace function public.tocar_atualizado_em() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.atualizado_em := now();
  return new;
end $$;
drop trigger if exists progresso_atualizado_em on public.progresso;
create trigger progresso_atualizado_em before update on public.progresso
  for each row execute function public.tocar_atualizado_em();

-- 5. Ao criar uma conta, cria o perfil com o nome informado (ou o nome do Google)
create or replace function public.criar_perfil() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfis (id, nome)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'nome', new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists ao_criar_usuario on auth.users;
create trigger ao_criar_usuario after insert on auth.users
  for each row execute function public.criar_perfil();

-- 6. Aprovação de contas e administrador: veja supabase/aprovacao.sql (rode depois deste arquivo).
