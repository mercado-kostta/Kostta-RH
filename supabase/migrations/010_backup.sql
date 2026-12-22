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
