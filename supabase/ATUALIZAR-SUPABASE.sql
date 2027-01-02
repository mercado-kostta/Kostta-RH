-- Kostta RH: ATUALIZAR O BANCO PARA O APP 0.67 (tudo de uma vez)
-- Rode uma vez no Supabase > SQL Editor > New query > colar tudo > Run.
-- Pode rodar de novo sem problema: nada é apagado e não há nada para trocar.
-- Junta, em ordem, os arquivos 005 a 011 (cadastro pelo app, perfis do celular,
-- permissões, várias lojas por acesso, horas extras, backup e
-- advertências).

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

-- ================= 010_backup =================
-- Kostta RH: backup e recuperação do app inteiro (app 0.57)
-- Rode uma vez no SQL Editor. Pode rodar de novo sem problema. Não tem nada para trocar.
-- Precisa do 006 ao 009 rodados antes (o ATUALIZAR-SUPABASE.sql já junta tudo).
--
-- Cada backup é uma foto completa, tirada em um único instante:
--   cadastros da rede, dados do RH, dados de todas as lojas, acessos, pedidos de acesso,
--   escalas publicadas no celular e divergências.
-- Não entram: senhas (ficam no login do Supabase) e historico_dados (registro interno, só cresce).
--
-- Tipos: diario (automático), manual, antes (guardado sozinho antes de restaurar ou trocar os dados)
--        e arquivo (backup baixado que foi carregado de volta).
-- Ninguém altera nem apaga um backup pelo app. Os diários ficam 60 dias; depois, 1 por mês.

create table if not exists public.backups (
  id           bigint generated always as identity primary key,
  momento      timestamptz not null,                 -- instante exato dos dados
  guardado_em  timestamptz not null default clock_timestamp(),
  tipo         text not null check (tipo in ('diario','manual','antes','arquivo')),
  nome         text not null default '',
  por          text not null default '',
  app_ver      text not null default '',
  dados        jsonb not null,
  verificacao  text not null,                        -- impressão digital: acusa arquivo alterado ou incompleto
  tamanho      bigint not null default 0,
  resumo       jsonb not null default '{}'::jsonb
);
create index if not exists backups_momento on public.backups (momento desc);

alter table public.backups enable row level security;
drop policy if exists rh_le_backups on public.backups;
create policy rh_le_backups on public.backups for select to authenticated
  using (public.meu_nivel() = 'rh');
revoke all on public.backups from anon, authenticated;
grant select on public.backups to authenticated;

-- Foto de tudo em um único comando (um único instante)
create or replace function public.backup_foto() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'rede',         (select r.dados from public.rede_dados r where r.id = 'rede'),
    'rh',           (select r.dados from public.rh_dados r where r.id = 'rh'),
    'lojas',        coalesce((select jsonb_object_agg(l.loja_id, l.dados) from public.loja_dados l), '{}'::jsonb),
    'acessos',      coalesce((select jsonb_agg(to_jsonb(a) order by a.email) from public.acessos a), '[]'::jsonb),
    'pedidos',      coalesce((select jsonb_agg(to_jsonb(p) order by p.email) from public.pedidos_acesso p), '[]'::jsonb),
    'publicadas',   coalesce((select jsonb_agg(to_jsonb(e) order by e.func_id, e.mes) from public.escala_publicada e), '[]'::jsonb),
    'divergencias', coalesce((select jsonb_agg(to_jsonb(d) order by d.criado_em, d.id) from public.divergencias d), '[]'::jsonb))
$$;

-- Números que aparecem na lista de backups
create or replace function public.backup_resumo(d jsonb) returns jsonb
language sql immutable set search_path = public as $$
  select jsonb_build_object(
    'lojas', case when jsonb_typeof(d -> 'rede' -> 'lojas') = 'array' then jsonb_array_length(d -> 'rede' -> 'lojas') else 0 end,
    'colaboradores', (select count(*) from jsonb_each(d -> 'lojas') l,
        jsonb_array_elements(case when jsonb_typeof(l.value -> 'func') = 'array' then l.value -> 'func' else '[]'::jsonb end) f
        where f ->> 'status' = 'ativo'),
    'acessos', jsonb_array_length(d -> 'acessos'),
    'divergencias', jsonb_array_length(d -> 'divergencias'))
$$;

-- Guarda um backup (uso interno: o app passa por criar_backup)
create or replace function public.backup_guardar(p_tipo text, p_nome text, p_ver text, p_por text) returns bigint
language plpgsql security definer set search_path = public as $$
declare d jsonb; m timestamptz; novo bigint;
begin
  m := clock_timestamp();
  d := public.backup_foto();
  if jsonb_typeof(d -> 'rede') is distinct from 'object' then return null; end if;  -- banco ainda sem cadastros
  insert into public.backups (momento, tipo, nome, por, app_ver, dados, verificacao, tamanho, resumo)
  values (m, p_tipo, left(coalesce(p_nome, ''), 120), coalesce(p_por, ''), left(coalesce(p_ver, ''), 20), d, md5(d::text), octet_length(d::text), public.backup_resumo(d))
  returning id into novo;
  return novo;
end $$;

-- Backup do dia: no máximo um por dia (horário de Brasília). Chamado às 3h pelo banco e, por garantia,
-- quando o Gerente de RH abre o app. Também faz a limpeza dos diários antigos.
create or replace function public.backup_diario() returns bigint
language plpgsql security definer set search_path = public as $$
declare novo bigint; hoje date := (now() at time zone 'America/Sao_Paulo')::date;
begin
  perform pg_advisory_xact_lock(5678010);
  if exists (select 1 from public.backups where tipo = 'diario' and (momento at time zone 'America/Sao_Paulo')::date = hoje) then return null; end if;
  novo := public.backup_guardar('diario', '', '', '');
  if novo is not null then
    delete from public.backups b where b.tipo = 'diario' and b.momento < now() - interval '60 days'
      and b.id not in (select min(x.id) from public.backups x where x.tipo = 'diario'
                       group by date_trunc('month', x.momento at time zone 'America/Sao_Paulo'));
  end if;
  return novo;
end $$;

create or replace function public.backup_so_rh() returns void
language plpgsql stable security definer set search_path = public as $$
begin
  if public.meu_nivel() is distinct from 'rh' then
    raise exception 'Só a Gerência de RH pode usar o backup.' using errcode = '42501';
  end if;
end $$;

-- ---------- chamadas do app (só Gerência de RH) ----------

create or replace function public.backup_do_dia() returns bigint
language plpgsql security definer set search_path = public as $$
begin
  perform public.backup_so_rh();
  return public.backup_diario();
end $$;

create or replace function public.criar_backup(p_tipo text, p_nome text default '', p_ver text default '') returns bigint
language plpgsql security definer set search_path = public as $$
begin
  perform public.backup_so_rh();
  if p_tipo is null or p_tipo not in ('manual', 'antes') then raise exception 'Tipo de backup inválido.'; end if;
  return public.backup_guardar(p_tipo, p_nome, p_ver, public.meu_email());
end $$;

-- Estado de agora, no mesmo formato de um backup, para comparar antes de restaurar
create or replace function public.backup_agora() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.backup_so_rh();
  return public.backup_foto();
end $$;

-- O agendamento das 3h está ligado?
create or replace function public.backup_agendado() returns boolean
language plpgsql stable security definer set search_path = public as $$
declare r boolean;
begin
  perform public.backup_so_rh();
  begin
    execute 'select exists (select 1 from cron.job where jobname = ''kostta-rh-backup'' and active)' into r;
  exception when others then r := false;
  end;
  return r;
end $$;

-- Backup baixado que volta para a lista (ainda não muda nenhum dado do app)
create or replace function public.importar_backup(p_arquivo jsonb) returns bigint
language plpgsql security definer set search_path = public as $$
declare d jsonb := p_arquivo -> 'dados'; v text; novo bigint;
begin
  perform public.backup_so_rh();
  if p_arquivo ->> 'formato' is distinct from 'kostta-rh-backup' or jsonb_typeof(d -> 'rede') is distinct from 'object'
     or jsonb_typeof(d -> 'lojas') is distinct from 'object' or jsonb_typeof(d -> 'acessos') is distinct from 'array'
     or jsonb_typeof(d -> 'publicadas') is distinct from 'array' or jsonb_typeof(d -> 'divergencias') is distinct from 'array' then
    raise exception 'Este arquivo não é um backup do Kostta RH.';
  end if;
  v := md5(d::text);
  if v is distinct from p_arquivo ->> 'verificacao' then
    raise exception 'O arquivo está incompleto ou foi alterado depois de baixado.';
  end if;
  select id into novo from public.backups where verificacao = v and momento = (p_arquivo ->> 'momento')::timestamptz limit 1;
  if novo is not null then return novo; end if;
  insert into public.backups (momento, tipo, nome, por, app_ver, dados, verificacao, tamanho, resumo)
  values ((p_arquivo ->> 'momento')::timestamptz, 'arquivo', left(coalesce(p_arquivo ->> 'nome', ''), 120), public.meu_email(),
          left(coalesce(p_arquivo ->> 'app_ver', ''), 20), d, v, octet_length(d::text), public.backup_resumo(d))
  returning id into novo;
  return novo;
end $$;

-- Volta o app inteiro para o momento do backup. Ou restaura tudo, ou não muda nada.
create or replace function public.restaurar_backup(p_id bigint, p_acessos boolean default true, p_ver text default '') returns bigint
language plpgsql security definer set search_path = public as $$
declare b public.backups; d jsonb; rh jsonb; copia jsonb; seg bigint; eu text := public.meu_email(); quando text; quem text;
begin
  perform public.backup_so_rh();
  select * into b from public.backups where id = p_id;
  if b.id is null then raise exception 'Backup não encontrado.'; end if;
  d := b.dados;
  if md5(d::text) <> b.verificacao then raise exception 'Este backup não passou na conferência. Nada foi alterado.'; end if;

  -- ninguém grava enquanto a restauração acontece
  lock table public.rede_dados, public.rh_dados, public.loja_dados, public.acessos, public.pedidos_acesso,
             public.escala_publicada, public.divergencias in share row exclusive mode;
  quando := to_char(b.momento at time zone 'America/Sao_Paulo', 'DD/MM/YYYY HH24:MI:SS');
  seg := public.backup_guardar('antes', 'Antes de restaurar ' || quando, p_ver, eu);
  select coalesce(nullif(nome, ''), email) into quem from public.acessos where email = eu;

  insert into public.rede_dados (id, dados) values ('rede', d -> 'rede')
    on conflict (id) do update set dados = excluded.dados;

  -- dados do RH: registra a restauração no histórico e mantém as datas da última cópia .json
  rh := case when jsonb_typeof(d -> 'rh') = 'object' then d -> 'rh' else '{}'::jsonb end;
  select dados -> 'copia' into copia from public.rh_dados where id = 'rh';
  if b.tipo = 'arquivo' then
    copia := coalesce(copia, '{}'::jsonb) || jsonb_build_object('car', jsonb_build_object('t', to_jsonb(now()), 'u', quem, 'de', to_jsonb(b.momento)));
  end if;
  rh := (rh - 'copia') || case when copia is null then '{}'::jsonb else jsonb_build_object('copia', copia) end;
  rh := rh || jsonb_build_object('hist',
    jsonb_build_array(jsonb_build_object('t', to_char(now() at time zone 'America/Sao_Paulo', 'DD/MM/YYYY HH24:MI'), 'u', quem, 'm', 'Restaurou o backup de ' || quando))
    || case when jsonb_typeof(rh -> 'hist') = 'array' then rh -> 'hist' else '[]'::jsonb end);
  insert into public.rh_dados (id, dados) values ('rh', rh)
    on conflict (id) do update set dados = excluded.dados;

  delete from public.loja_dados l where not (d -> 'lojas' ? l.loja_id);
  insert into public.loja_dados (loja_id, dados) select x.key, x.value from jsonb_each(d -> 'lojas') x
    on conflict (loja_id) do update set dados = excluded.dados;

  delete from public.escala_publicada where func_id is not null;
  insert into public.escala_publicada select * from jsonb_populate_recordset(null::public.escala_publicada, d -> 'publicadas');

  delete from public.divergencias where id is not null;
  insert into public.divergencias select * from jsonb_populate_recordset(null::public.divergencias, d -> 'divergencias');

  if p_acessos then
    -- quem está restaurando nunca perde o próprio acesso
    delete from public.acessos a where a.email <> eu;
    insert into public.acessos select * from jsonb_populate_recordset(null::public.acessos, d -> 'acessos') a where a.email <> eu;
    insert into public.pedidos_acesso select * from jsonb_populate_recordset(null::public.pedidos_acesso, coalesce(d -> 'pedidos', '[]'::jsonb)) p
      on conflict (email) do nothing;
    delete from public.pedidos_acesso p where exists (select 1 from public.acessos a where a.email = p.email);
  end if;
  return seg;
end $$;

revoke all on function public.backup_foto(), public.backup_resumo(jsonb), public.backup_guardar(text, text, text, text),
  public.backup_diario(), public.backup_so_rh() from public, anon, authenticated;
revoke all on function public.backup_do_dia(), public.criar_backup(text, text, text), public.backup_agora(), public.backup_agendado(),
  public.importar_backup(jsonb), public.restaurar_backup(bigint, boolean, text) from public, anon;
grant execute on function public.backup_do_dia(), public.criar_backup(text, text, text), public.backup_agora(), public.backup_agendado(),
  public.importar_backup(jsonb), public.restaurar_backup(bigint, boolean, text) to authenticated;

-- Agendamento: todo dia às 3h de Brasília (6h UTC). Se o agendador não estiver disponível,
-- o backup do dia continua sendo feito na primeira vez que o Gerente de RH abre o app.
do $$
begin
  if not exists (select 1 from pg_extension where extname = 'pg_cron') then
    create extension pg_cron with schema pg_catalog;
  end if;
  perform cron.schedule('kostta-rh-backup', '0 6 * * *', 'select public.backup_diario()');
exception when others then
  raise notice 'Agendador indisponível: %', sqlerrm;
end $$;

-- Primeiro backup, já com os dados de agora
select public.backup_diario();
select 'Backup ativado. Guardados: ' || count(*) as resultado from public.backups;

-- ================= 011_advertencias =================
-- Kostta RH: vias assinadas das advertências (módulo Advertências)
-- Rode uma vez no SQL Editor. Pode rodar de novo sem problema. Não tem nada para trocar.
-- Precisa do 007_permissoes.sql e do 008_varias_lojas.sql rodados antes.
--
-- Os dados da advertência ficam junto dos dados de cada loja (loja_dados). Aqui é criada a pasta
-- privada que guarda o arquivo digitalizado, separado por loja: "idDaLoja/arquivo".
--   Enviar: só a Gerência de RH.
--   Abrir:  Gerência de RH, e Diretoria e Gerente de loja nas lojas que veem, com a permissão
--           "Ver as advertências" marcada em Perfis.
-- Ninguém troca nem apaga um arquivo pelo app.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('advertencias', 'advertencias', false, 10485760, array['application/pdf', 'image/jpeg'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists adv_abrir on storage.objects;
create policy adv_abrir on storage.objects for select to authenticated
  using (bucket_id = 'advertencias' and public.pode('adv_ver') and public.ve_loja(split_part(name, '/', 1)));

drop policy if exists adv_enviar on storage.objects;
create policy adv_enviar on storage.objects for insert to authenticated
  with check (bucket_id = 'advertencias' and public.meu_nivel() = 'rh');

select 'Advertências ativadas.' as resultado from storage.buckets where id = 'advertencias';
