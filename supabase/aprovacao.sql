-- Palavra liberada: aprovação de contas (rode DEPOIS do schema.sql)
-- SQL Editor > New query > cole tudo > troque SEU-EMAIL-AQUI pelo e-mail da sua conta > Run.
-- Pode rodar de novo sem problema.

-- 1. Situação da conta e administrador
alter table public.perfis add column if not exists email text;
alter table public.perfis add column if not exists status text not null default 'pendente';
alter table public.perfis add column if not exists admin boolean not null default false;
alter table public.perfis add column if not exists decidido_em timestamptz;
alter table public.perfis drop constraint if exists perfis_status_valido;
alter table public.perfis add constraint perfis_status_valido check (status in ('pendente', 'aprovado', 'recusado'));
update public.perfis p set email = u.email from auth.users u where u.id = p.id and p.email is null;

-- 2. Conta nova: perfil com nome e e-mail, sempre "pendente"
create or replace function public.criar_perfil() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfis (id, nome, email)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'nome', new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)), new.email)
  on conflict (id) do nothing;
  return new;
end $$;

-- 3. Funções de apoio (evitam que a pessoa mude a própria situação)
create or replace function public.eh_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select admin from public.perfis where id = auth.uid()), false)
$$;
create or replace function public.eh_aprovado() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select status = 'aprovado' from public.perfis where id = auth.uid()), false)
$$;
create or replace function public.decidir_conta(alvo uuid, novo text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.eh_admin() then raise exception 'Somente o administrador pode aprovar contas.'; end if;
  if novo not in ('pendente', 'aprovado', 'recusado') then raise exception 'Situação inválida: %', novo; end if;
  if alvo = auth.uid() then raise exception 'Você não pode mudar a situação da sua própria conta.'; end if;
  update public.perfis set status = novo, decidido_em = now() where id = alvo;
end $$;
revoke execute on function public.eh_admin(), public.eh_aprovado(), public.decidir_conta(uuid, text) from public, anon;
grant execute on function public.eh_admin(), public.eh_aprovado(), public.decidir_conta(uuid, text) to authenticated;

-- 4. Perfil: a pessoa só pode mudar o próprio nome; o administrador vê todos
revoke insert, update, delete on public.perfis from anon, authenticated;
grant select on public.perfis to authenticated;
grant update (nome) on public.perfis to authenticated;
drop policy if exists "perfil: ver o proprio" on public.perfis;
drop policy if exists "perfil: criar o proprio" on public.perfis;
drop policy if exists "perfil: ver o proprio ou admin" on public.perfis;
create policy "perfil: ver o proprio ou admin" on public.perfis for select to authenticated
  using ((select auth.uid()) = id or (select public.eh_admin()));

-- 5. Progresso: só contas aprovadas leem e gravam (cada uma o seu)
drop policy if exists "progresso: ver o proprio" on public.progresso;
drop policy if exists "progresso: criar o proprio" on public.progresso;
drop policy if exists "progresso: alterar o proprio" on public.progresso;
drop policy if exists "progresso: apagar o proprio" on public.progresso;
create policy "progresso: ver o proprio" on public.progresso for select to authenticated
  using ((select auth.uid()) = user_id and (select public.eh_aprovado()));
create policy "progresso: criar o proprio" on public.progresso for insert to authenticated
  with check ((select auth.uid()) = user_id and (select public.eh_aprovado()));
create policy "progresso: alterar o proprio" on public.progresso for update to authenticated
  using ((select auth.uid()) = user_id and (select public.eh_aprovado()))
  with check ((select auth.uid()) = user_id and (select public.eh_aprovado()));
create policy "progresso: apagar o proprio" on public.progresso for delete to authenticated
  using ((select auth.uid()) = user_id and (select public.eh_aprovado()));

-- 6. Você como administrador (troque pelo e-mail da sua conta no app)
update public.perfis set admin = true, status = 'aprovado', decidido_em = now()
  where id = (select id from auth.users where email = lower('SEU-EMAIL-AQUI'));

-- Conferência: deve mostrar sua conta com admin = true e status = aprovado
select nome, email, status, admin from public.perfis order by criado_em;
