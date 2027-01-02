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
