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
