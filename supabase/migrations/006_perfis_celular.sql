-- Kostta RH: perfis novos e app do celular (app 0.34)
-- Rode uma vez no SQL Editor. Pode rodar de novo sem problema. Não tem nada para trocar.
--
-- Perfis:
--   rh  Gerente de RH ........ tudo, todas as lojas
--   dir Diretoria ............ consulta todas as lojas, ou só uma loja
--   ger Gerente de loja ...... consulta a sua loja
--   op  Operador de loja ..... consulta a sua loja
--   enc Encarregado de setor . vê no celular a escala publicada do seu setor
--   col Colaborador .......... vê no celular só a própria escala
-- Encarregado e Colaborador não leem os cadastros: só a escala publicada quando o RH finaliza.
-- Divergências: o colaborador (ou o encarregado) sinaliza um dia da escala; o RH responde e resolve.

alter table public.acessos drop constraint if exists acessos_nivel_check;
alter table public.acessos add constraint acessos_nivel_check check (nivel in ('rh','dir','ger','op','enc','col'));
alter table public.acessos add column if not exists setor_id text;
alter table public.acessos add column if not exists func_id text;

create or replace function public.meu_setor() returns text
language sql stable security definer set search_path = public as $$
  select setor_id from public.acessos where email = public.meu_email()
$$;

create or replace function public.meu_func() returns text
language sql stable security definer set search_path = public as $$
  select func_id from public.acessos where email = public.meu_email()
$$;

-- Pode ver os dados desta loja (cadastros e escala completa)?
create or replace function public.ve_loja(l text) returns boolean
language sql stable security definer set search_path = public as $$
  select case public.meu_nivel()
    when 'rh' then true
    when 'dir' then public.minha_loja() is null or l = public.minha_loja()
    when 'ger' then l = public.minha_loja()
    when 'op' then l = public.minha_loja()
    else false end
$$;

-- Cadastros: Encarregado e Colaborador não leem
drop policy if exists ler_rede on public.rede_dados;
create policy ler_rede on public.rede_dados for select to authenticated
  using (public.meu_nivel() in ('rh','dir','ger','op'));

drop policy if exists ler_rh on public.rh_dados;
create policy ler_rh on public.rh_dados for select to authenticated
  using (public.meu_nivel() = 'rh' or (public.meu_nivel() = 'dir' and public.minha_loja() is null));

drop policy if exists ler_loja on public.loja_dados;
create policy ler_loja on public.loja_dados for select to authenticated
  using (public.ve_loja(loja_id));

-- Escala publicada no celular: uma linha por colaborador e mês, gravada ao finalizar
create table if not exists public.escala_publicada (
  func_id        text not null,
  mes            text not null,
  loja_id        text not null,
  setor_id       text not null,
  dados          jsonb not null,
  publicado_em   timestamptz not null default now(),
  publicado_por  text default public.meu_email(),
  primary key (func_id, mes)
);
create index if not exists escala_publicada_setor on public.escala_publicada (setor_id, mes);
alter table public.escala_publicada enable row level security;

drop policy if exists ver_publicada on public.escala_publicada;
drop policy if exists rh_grava_publicada on public.escala_publicada;
create policy ver_publicada on public.escala_publicada for select to authenticated
  using (public.ve_loja(loja_id)
    or (public.meu_nivel() = 'enc' and loja_id = public.minha_loja() and setor_id = public.meu_setor())
    or (public.meu_nivel() = 'col' and func_id = public.meu_func()));
create policy rh_grava_publicada on public.escala_publicada for all to authenticated
  using (public.meu_nivel() = 'rh') with check (public.meu_nivel() = 'rh');

-- Divergências sinalizadas na escala
create table if not exists public.divergencias (
  id             uuid primary key default gen_random_uuid(),
  loja_id        text not null,
  setor_id       text not null,
  func_id        text not null,
  nome           text not null default '',
  mes            text not null,
  dia            date not null,
  texto          text not null check (length(texto) between 1 and 1000),
  status         text not null default 'aberta' check (status in ('aberta','resolvida')),
  resposta       text,
  criado_por     text not null default public.meu_email(),
  criado_por_nome text not null default '',
  criado_em      timestamptz not null default now(),
  resolvido_em   timestamptz,
  resolvido_por  text
);
create index if not exists divergencias_loja on public.divergencias (loja_id, status, criado_em desc);
alter table public.divergencias enable row level security;

drop policy if exists ver_divergencia on public.divergencias;
drop policy if exists criar_divergencia on public.divergencias;
drop policy if exists rh_trata_divergencia on public.divergencias;
drop policy if exists rh_apaga_divergencia on public.divergencias;
create policy ver_divergencia on public.divergencias for select to authenticated
  using (public.ve_loja(loja_id)
    or (public.meu_nivel() = 'enc' and loja_id = public.minha_loja() and setor_id = public.meu_setor())
    or (public.meu_nivel() = 'col' and func_id = public.meu_func()));
-- Quem vê a escala do colaborador pode sinalizar; sempre como aberta e em nome de quem está logado
create policy criar_divergencia on public.divergencias for insert to authenticated
  with check (criado_por = public.meu_email() and status = 'aberta' and resposta is null and resolvido_em is null
    and (public.meu_nivel() = 'rh'
      or exists (select 1 from public.escala_publicada e
                 where e.func_id = divergencias.func_id and e.mes = divergencias.mes
                   and e.loja_id = divergencias.loja_id and e.setor_id = divergencias.setor_id
                   and (public.ve_loja(e.loja_id)
                     or (public.meu_nivel() = 'enc' and e.loja_id = public.minha_loja() and e.setor_id = public.meu_setor())
                     or (public.meu_nivel() = 'col' and e.func_id = public.meu_func())))));
create policy rh_trata_divergencia on public.divergencias for update to authenticated
  using (public.meu_nivel() = 'rh') with check (public.meu_nivel() = 'rh');
create policy rh_apaga_divergencia on public.divergencias for delete to authenticated
  using (public.meu_nivel() = 'rh');

revoke all on public.escala_publicada, public.divergencias from anon;
grant select, insert, update, delete on public.escala_publicada, public.divergencias to authenticated;
