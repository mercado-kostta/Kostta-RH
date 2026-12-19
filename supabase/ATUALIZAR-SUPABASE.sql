-- Kostta RH: ATUALIZAR O BANCO PARA O APP 0.50 (tudo de uma vez)
-- Rode uma vez no Supabase > SQL Editor > New query > colar tudo > Run.
-- Pode rodar de novo sem problema: nada é apagado e não há nada para trocar.
-- Junta, em ordem, os arquivos 005 a 009 (cadastro pelo app, perfis do celular,
-- permissões, várias lojas por acesso e horas extras).

-- ================= 005_cadastro_pelo_app =================
-- Kostta RH: cadastro pelo próprio app (Criar conta / Esqueci minha senha).
-- Rode uma vez no SQL Editor. Pode rodar de novo sem problema. Não tem nada para trocar.
--
-- Como funciona:
--   1. A pessoa abre o app, clica em "Criar conta", informa nome, e-mail e senha.
--   2. Ela confirma o e-mail pelo link que chega na caixa de entrada.
--   3. O pedido aparece para o Gerente de RH em Cadastros e ajustes > Perfis > Pedidos de acesso.
--   4. O Gerente de RH clica em Liberar, escolhe o perfil (e a loja) e pronto.

create table if not exists public.pedidos_acesso (
  email     text primary key,
  nome      text not null default '',
  criado_em timestamptz not null default now()
);

alter table public.pedidos_acesso enable row level security;

drop policy if exists pedido_proprio_grava on public.pedidos_acesso;
drop policy if exists pedido_proprio_altera on public.pedidos_acesso;
drop policy if exists pedido_ver on public.pedidos_acesso;
drop policy if exists pedido_rh_apaga on public.pedidos_acesso;

-- Cada pessoa só registra o pedido do próprio e-mail
create policy pedido_proprio_grava on public.pedidos_acesso for insert to authenticated
  with check (email = public.meu_email());
create policy pedido_proprio_altera on public.pedidos_acesso for update to authenticated
  using (email = public.meu_email()) with check (email = public.meu_email());
-- A pessoa vê o próprio pedido; o Gerente de RH vê todos
create policy pedido_ver on public.pedidos_acesso for select to authenticated
  using (email = public.meu_email() or public.meu_nivel() = 'rh');
-- Só o Gerente de RH libera (apaga o pedido) ou recusa
create policy pedido_rh_apaga on public.pedidos_acesso for delete to authenticated
  using (public.meu_nivel() = 'rh');

grant select, insert, update, delete on public.pedidos_acesso to authenticated;

-- A senha agora é criada pela própria pessoa no app: a função de senha inicial não é mais usada.
drop function if exists public.criar_acesso(text, text, text, text, text);

-- ================= 006_perfis_celular =================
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

-- ================= 007_permissoes =================
-- Kostta RH: permissões de cada perfil editadas pela Gerência de RH (app 0.38)
-- Rode uma vez no SQL Editor. Pode rodar de novo sem problema. Não tem nada para trocar.
-- Precisa do 006_perfis_celular.sql rodado antes.
--
-- A tabela de permissões fica no app, em Cadastros e ajustes > Perfis, e é guardada
-- junto dos cadastros da rede (rede_dados.dados -> 'perm'). Só a Gerência de RH altera.
-- Aqui o banco passa a conferir essa tabela antes de aceitar uma gravação:
--   escala_aj, finalizar, cad_ed, cand_ed, exp : gravar os dados da sua loja
--   finalizar : publicar a escala no celular
--   div_res   : responder e resolver divergências
--   cel_div   : sinalizar divergência pelo celular (Encarregado e Colaborador)

-- O perfil logado tem esta permissão? (Gerência de RH: sempre)
create or replace function public.pode(chave text) returns boolean
language sql stable security definer set search_path = public as $$
  select case
    when public.meu_nivel() = 'rh' then true
    when public.meu_nivel() is null then false
    else coalesce(
      (select (r.dados -> 'perm' -> public.meu_nivel() ->> chave)::boolean from public.rede_dados r where r.id = 'rede'),
      chave = 'cel_div')   -- padrão: só sinalizar divergência vem liberado
  end
$$;

-- Permissões do perfil logado (o celular usa para mostrar ou não o botão de divergência)
create or replace function public.minhas_permissoes() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce((select r.dados -> 'perm' -> public.meu_nivel() from public.rede_dados r where r.id = 'rede'), '{}'::jsonb)
$$;
revoke all on function public.pode(text), public.minhas_permissoes() from public, anon;
grant execute on function public.pode(text), public.minhas_permissoes() to authenticated;

-- Dados da loja: Diretoria, Gerente e Operador com permissão de alterar gravam a loja que veem
drop policy if exists perfil_altera_loja on public.loja_dados;
create policy perfil_altera_loja on public.loja_dados for update to authenticated
  using (public.meu_nivel() in ('dir','ger','op') and public.ve_loja(loja_id)
    and (public.pode('escala_aj') or public.pode('finalizar') or public.pode('cad_ed') or public.pode('cand_ed') or public.pode('exp')))
  with check (public.meu_nivel() in ('dir','ger','op') and public.ve_loja(loja_id)
    and (public.pode('escala_aj') or public.pode('finalizar') or public.pode('cad_ed') or public.pode('cand_ed') or public.pode('exp')));

-- Publicar a escala no celular ao finalizar
drop policy if exists perfil_publica on public.escala_publicada;
create policy perfil_publica on public.escala_publicada for all to authenticated
  using (public.meu_nivel() in ('dir','ger','op') and public.pode('finalizar') and public.ve_loja(loja_id))
  with check (public.meu_nivel() in ('dir','ger','op') and public.pode('finalizar') and public.ve_loja(loja_id));

-- Responder e resolver divergências
drop policy if exists perfil_trata_divergencia on public.divergencias;
create policy perfil_trata_divergencia on public.divergencias for update to authenticated
  using (public.meu_nivel() in ('dir','ger','op') and public.pode('div_res') and public.ve_loja(loja_id))
  with check (public.meu_nivel() in ('dir','ger','op') and public.pode('div_res') and public.ve_loja(loja_id));

-- Sinalizar divergência: igual ao 006, mais a permissão cel_div para Encarregado e Colaborador
drop policy if exists criar_divergencia on public.divergencias;
create policy criar_divergencia on public.divergencias for insert to authenticated
  with check (criado_por = public.meu_email() and status = 'aberta' and resposta is null and resolvido_em is null
    and (public.meu_nivel() not in ('enc','col') or public.pode('cel_div'))
    and (public.meu_nivel() = 'rh'
      or exists (select 1 from public.escala_publicada e
                 where e.func_id = divergencias.func_id and e.mes = divergencias.mes
                   and e.loja_id = divergencias.loja_id and e.setor_id = divergencias.setor_id
                   and (public.ve_loja(e.loja_id)
                     or (public.meu_nivel() = 'enc' and e.loja_id = public.minha_loja() and e.setor_id = public.meu_setor())
                     or (public.meu_nivel() = 'col' and e.func_id = public.meu_func())))));

-- ================= 008_varias_lojas =================
-- Kostta RH: Diretoria e Gerente de loja com mais de uma loja (app 0.41)
-- Rode uma vez no SQL Editor. Pode rodar de novo sem problema. Não tem nada para trocar.
-- Precisa do 006_perfis_celular.sql rodado antes.
--
-- Em Perfis, as lojas de cada acesso passam a ser marcadas em caixas. Com uma loja só,
-- nada muda (coluna loja_id). Com várias, a lista fica na coluna nova lojas.

alter table public.acessos add column if not exists lojas text[];

-- Operador de loja saiu do app: quem ainda estiver assim passa a Gerente de loja
update public.acessos set nivel = 'ger' where nivel = 'op';

-- Lojas que a pessoa vê (null = todas)
create or replace function public.minhas_lojas() returns text[]
language sql stable security definer set search_path = public as $$
  select case when lojas is not null and cardinality(lojas) > 0 then lojas
              when loja_id is not null then array[loja_id] end
  from public.acessos where email = public.meu_email()
$$;

-- Pode ver os dados desta loja (cadastros e escala completa)?
create or replace function public.ve_loja(l text) returns boolean
language sql stable security definer set search_path = public as $$
  select case public.meu_nivel()
    when 'rh' then true
    when 'dir' then public.minhas_lojas() is null or l = any(public.minhas_lojas())
    when 'ger' then coalesce(l = any(public.minhas_lojas()), false)
    when 'op' then coalesce(l = any(public.minhas_lojas()), false)
    else false end
$$;

-- ================= 009_horas_extras =================
-- Kostta RH: horas extras (app 0.43)
-- Rode uma vez no SQL Editor. Pode rodar de novo sem problema. Não tem nada para trocar.
-- Precisa do 007_permissoes.sql e do 008_varias_lojas.sql rodados antes.
--
-- Os lançamentos de horas extras ficam nos dados de cada loja (loja_dados), junto dos
-- colaboradores e do salário base. A Gerência de RH sempre grava. Diretoria e Gerente de loja
-- passam a gravar também quando a permissão nova "hx" (Lançar horas extras) estiver marcada
-- em Perfis.

drop policy if exists perfil_altera_loja on public.loja_dados;
create policy perfil_altera_loja on public.loja_dados for update to authenticated
  using (public.meu_nivel() in ('dir','ger','op') and public.ve_loja(loja_id)
    and (public.pode('escala_aj') or public.pode('finalizar') or public.pode('cad_ed') or public.pode('cand_ed') or public.pode('exp') or public.pode('hx')))
  with check (public.meu_nivel() in ('dir','ger','op') and public.ve_loja(loja_id)
    and (public.pode('escala_aj') or public.pode('finalizar') or public.pode('cad_ed') or public.pode('cand_ed') or public.pode('exp') or public.pode('hx')));
