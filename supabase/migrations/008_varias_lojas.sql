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
