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
