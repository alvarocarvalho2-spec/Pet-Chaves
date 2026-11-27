-- =============================================================================
-- PET CHAVES — CASA DE RAÇÕES
-- Script completo e idempotente para o SQL Editor do Supabase
-- Projeto: https://qvzntiiuubishtautjnj.supabase.co
-- =============================================================================

-- 1. TABELAS ------------------------------------------------------------------

create table if not exists public.categories (
  id text primary key,
  name text not null,
  parent_id text references public.categories(id) on delete cascade,
  icon text default 'PawPrint',
  image text default '',
  sort_order int default 0,
  created_at timestamptz default now()
);

create table if not exists public.products (
  id text primary key,
  name text not null,
  brand text not null default '',
  price numeric(10,2) not null default 0,
  promo_price numeric(10,2),
  description text default '',
  image text default '',
  category_id text references public.categories(id) on delete set null,
  featured boolean default false,
  active boolean default true,
  created_at timestamptz default now()
);

create table if not exists public.store_settings (
  id int primary key default 1,
  store_name text default 'Pet Chaves',
  whatsapp text default '558598296219',
  email text default '',
  address text default '',
  hours text default '',
  instagram text default '',
  facebook text default '',
  announcement text default 'Peça pelo WhatsApp e receba atendimento rápido e personalizado!',
  logo text default '/logo.jpg',
  trade_name text default 'PET CHAVES RAÇÕES',
  legal_name text default 'PET CHAVES RACOES PARA ANIMAIS DE ESTIMACAO',
  cnpj text default '57.435.055/0001-41',
  company_size text default 'Microempresa (ME)',
  legal_nature text default 'Empresário Individual',
  economic_activity text default 'Comércio varejista de animais vivos e de artigos e alimentos para animais de estimação',
  cnae text default '47.89-0-04',
  opening_date text default '25/09/2024',
  registered_address text default 'Rua Prata, nº 520, Bairro Nossa Senhora Aparecida, Uberlândia - MG, CEP 38400-622.',
  constraint single_row check (id = 1)
);

-- Caso a tabela store_settings já exista de uma execução anterior, garante as colunas institucionais:
alter table public.store_settings add column if not exists trade_name text default 'PET CHAVES RAÇÕES';
alter table public.store_settings add column if not exists legal_name text default 'PET CHAVES RACOES PARA ANIMAIS DE ESTIMACAO';
alter table public.store_settings add column if not exists cnpj text default '57.435.055/0001-41';
alter table public.store_settings add column if not exists company_size text default 'Microempresa (ME)';
alter table public.store_settings add column if not exists legal_nature text default 'Empresário Individual';
alter table public.store_settings add column if not exists economic_activity text default 'Comércio varejista de animais vivos e de artigos e alimentos para animais de estimação';
alter table public.store_settings add column if not exists cnae text default '47.89-0-04';
alter table public.store_settings add column if not exists opening_date text default '25/09/2024';
alter table public.store_settings add column if not exists registered_address text default 'Rua Prata, nº 520, Bairro Nossa Senhora Aparecida, Uberlândia - MG, CEP 38400-622.';

-- 2. ROW LEVEL SECURITY (RLS) -------------------------------------------------

alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.store_settings enable row level security;

drop policy if exists "public read categories" on public.categories;
create policy "public read categories" on public.categories
  for select using (true);

drop policy if exists "public read active products" on public.products;
create policy "public read active products" on public.products
  for select using (active = true);

drop policy if exists "public read settings" on public.store_settings;
create policy "public read settings" on public.store_settings
  for select using (true);

drop policy if exists "admin write categories" on public.categories;
create policy "admin write categories" on public.categories
  for all to authenticated using (true) with check (true);

drop policy if exists "admin write products" on public.products;
create policy "admin write products" on public.products
  for all to authenticated using (true) with check (true);

drop policy if exists "admin write settings" on public.store_settings;
create policy "admin write settings" on public.store_settings
  for all to authenticated using (true) with check (true);

-- 3. STORAGE BUCKET PARA IMAGENS ----------------------------------------------

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

drop policy if exists "public read images" on storage.objects;
create policy "public read images" on storage.objects
  for select using (bucket_id = 'product-images');

drop policy if exists "admin upload images" on storage.objects;
create policy "admin upload images" on storage.objects
  for insert to authenticated with check (bucket_id = 'product-images');

drop policy if exists "admin update images" on storage.objects;
create policy "admin update images" on storage.objects
  for update to authenticated using (bucket_id = 'product-images');

drop policy if exists "admin delete images" on storage.objects;
create policy "admin delete images" on storage.objects
  for delete to authenticated using (bucket_id = 'product-images');

-- 4. DADOS INICIAIS (CONFIGURAÇÕES, CATEGORIAS E PRODUTOS ILUSTRATIVOS) -------

insert into public.store_settings (
  id, store_name, whatsapp, email, address, hours, instagram, facebook,
  announcement, logo, trade_name, legal_name, cnpj, company_size,
  legal_nature, economic_activity, cnae, opening_date, registered_address
) values (
  1,
  'Pet Chaves',
  '558598296219',
  '',
  '',
  '',
  '',
  '',
  'Peça pelo WhatsApp e receba atendimento rápido e personalizado!',
  '/logo.jpg',
  'PET CHAVES RAÇÕES',
  'PET CHAVES RACOES PARA ANIMAIS DE ESTIMACAO',
  '57.435.055/0001-41',
  'Microempresa (ME)',
  'Empresário Individual',
  'Comércio varejista de animais vivos e de artigos e alimentos para animais de estimação',
  '47.89-0-04',
  '25/09/2024',
  'Rua Prata, nº 520, Bairro Nossa Senhora Aparecida, Uberlândia - MG, CEP 38400-622.'
) on conflict (id) do nothing;

insert into public.categories (id, name, parent_id, icon, image, sort_order) values
  ('caes', 'Cães', null, 'Dog', 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=900&q=80', 1),
  ('gatos', 'Gatos', null, 'Cat', 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=900&q=80', 2),
  ('aves', 'Aves', null, 'Bird', 'https://images.unsplash.com/photo-1552728089-57bdde30beb3?auto=format&fit=crop&w=900&q=80', 3),
  ('outros', 'Outros Animais', null, 'Rabbit', 'https://images.unsplash.com/photo-1425082661705-1834bfd09dca?auto=format&fit=crop&w=900&q=80', 4),
  ('acessorios', 'Acessórios e Cuidados', null, 'ShoppingBag', 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?auto=format&fit=crop&w=900&q=80', 5),
  ('caes-racoes', 'Rações para Cães', 'caes', 'Bone', '', 1),
  ('caes-petiscos', 'Petiscos para Cães', 'caes', 'Cookie', '', 2),
  ('caes-brinquedos', 'Brinquedos para Cães', 'caes', 'CircleDot', '', 3),
  ('caes-higiene', 'Higiene e Cuidados', 'caes', 'Sparkles', '', 4),
  ('caes-acessorios', 'Acessórios para Cães', 'caes', 'Tag', '', 5),
  ('gatos-racoes', 'Rações para Gatos', 'gatos', 'Fish', '', 1),
  ('gatos-areia', 'Areias Sanitárias', 'gatos', 'Layers', '', 2),
  ('gatos-petiscos', 'Petiscos para Gatos', 'gatos', 'Cookie', '', 3),
  ('gatos-brinquedos', 'Brinquedos para Gatos', 'gatos', 'Feather', '', 4),
  ('gatos-acessorios', 'Acessórios para Gatos', 'gatos', 'Tag', '', 5),
  ('aves-racoes', 'Rações e Sementes', 'aves', 'Wheat', '', 1),
  ('aves-acessorios', 'Suplementos e Acessórios', 'aves', 'Pill', '', 2),
  ('outros-peixes', 'Peixes', 'outros', 'Fish', '', 1),
  ('outros-roedores', 'Roedores', 'outros', 'Rat', '', 2),
  ('outros-geral', 'Outros Pets', 'outros', 'PawPrint', '', 3),
  ('ac-higiene', 'Higiene', 'acessorios', 'Sparkles', '', 1),
  ('ac-coleiras', 'Coleiras e Guias', 'acessorios', 'Link', '', 2),
  ('ac-comedouros', 'Comedouros e Bebedouros', 'acessorios', 'GlassWater', '', 3),
  ('ac-diversos', 'Produtos Diversos', 'acessorios', 'Package', '', 4)
on conflict (id) do nothing;

insert into public.products (id, name, brand, price, promo_price, category_id, image, description, featured, active) values
  ('p01', 'Ração Premium Frango e Arroz — Cães Adultos 10kg', 'NutriPet', 189.90, 159.90, 'caes-racoes', 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?auto=format&fit=crop&w=900&q=80', 'Alimento completo e balanceado para cães adultos de todos os portes. Proteína de frango de alta qualidade, arroz e vegetais selecionados para energia e digestão saudável.', true, true),
  ('p02', 'Ração Filhotes Raças Pequenas 3kg', 'NutriPet', 89.90, null, 'caes-racoes', 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=900&q=80', 'Nutrição especial para filhotes de raças pequenas, com DHA para o desenvolvimento cerebral e cálcio na medida certa para ossos fortes.', false, true),
  ('p03', 'Ração Sênior Salmão e Batata Doce 7,5kg', 'VidaPet', 149.90, null, 'caes-racoes', 'https://images.unsplash.com/photo-1477884213360-7e9d7dcc1e48?auto=format&fit=crop&w=900&q=80', 'Fórmula leve para cães idosos, com ômega 3 do salmão para articulações saudáveis e controle de peso.', false, true),
  ('p04', 'Bifinho de Carne Bovina 500g', 'CãoFeliz', 24.90, 19.90, 'caes-petiscos', 'https://images.unsplash.com/photo-1591946614720-90a587da4a36?auto=format&fit=crop&w=900&q=80', 'Petisco macio de carne bovina, ideal para recompensar e treinar seu cão. Sem corantes artificiais.', false, true),
  ('p05', 'Osso Recheado Defumado 300g', 'CãoFeliz', 18.90, null, 'caes-petiscos', 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=900&q=80', 'Osso com recheio saboroso que ajuda na higiene dental e diverte por horas. Supervisione o consumo.', false, true),
  ('p06', 'Bolinha Resistente com Apito', 'BrincaPet', 29.90, null, 'caes-brinquedos', 'https://images.unsplash.com/photo-1537151625747-768eb6cf92b2?auto=format&fit=crop&w=900&q=80', 'Brinquedo de borracha atóxica com apito interno. Estimula o instinto de caça e alivia o estresse.', false, true),
  ('p07', 'Corda Trançada para Puxar e Morder', 'BrincaPet', 34.90, 27.90, 'caes-brinquedos', 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=900&q=80', 'Corda de algodão trançada com nós reforçados, perfeita para brincadeiras de cabo de guerra e para a saúde dos dentes.', false, true),
  ('p08', 'Shampoo Neutro Hipoalergênico 500ml', 'PetCare', 39.90, null, 'caes-higiene', 'https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=900&q=80', 'Limpeza suave para peles sensíveis. pH balanceado, sem parabenos, com aloe vera e aveia.', false, true),
  ('p09', 'Escova Removedora de Pelos Soltos', 'PetCare', 49.90, null, 'caes-higiene', 'https://images.unsplash.com/photo-1535930891776-0c2dfb7dada1?auto=format&fit=crop&w=900&q=80', 'Remove pelos soltos e reduz a queda em casa. Cabo ergonômico e cerdas de aço inoxidável.', false, true),
  ('p10', 'Coleira de Nylon Ajustável', 'PetStyle', 44.90, null, 'caes-acessorios', 'https://images.unsplash.com/photo-1548767797-d8c844163c4c?auto=format&fit=crop&w=900&q=80', 'Coleira resistente em nylon com fivela de engate rápido e argola em metal para a guia.', false, true),
  ('p11', 'Guia Retrátil 5 Metros', 'PetStyle', 59.90, 49.90, 'caes-acessorios', 'https://images.unsplash.com/photo-1530281700549-e82e7bf110d6?auto=format&fit=crop&w=900&q=80', 'Guia retrátil com trava de segurança e cordão de alta resistência. Mais liberdade nos passeios.', false, true),
  ('p12', 'Ração Gatos Castrados Frango 7,5kg', 'Felina', 139.90, 119.90, 'gatos-racoes', 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=900&q=80', 'Alimento completo para gatos castrados, com controle de peso e saúde urinária. Taurina e ômega 6 para pelagem brilhante.', true, true),
  ('p13', 'Ração Gatos Filhotes Leite 3kg', 'Felina', 79.90, null, 'gatos-racoes', 'https://images.unsplash.com/photo-1526336024174-e58f5cdd8e13?auto=format&fit=crop&w=900&q=80', 'Nutrição completa para filhotes até 12 meses, com cálcio e DHA para crescimento saudável.', false, true),
  ('p14', 'Areia Sanitária Sílica Premium 12kg', 'LimpaPet', 69.90, null, 'gatos-areia', 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=900&q=80', 'Sílica de alta absorção com controle de odor por até 30 dias. Grãos que não grudam nas patinhas.', false, true),
  ('p15', 'Areia Sanitária Bentonita 20kg', 'LimpaPet', 49.90, 39.90, 'gatos-areia', 'https://images.unsplash.com/photo-1592194996308-7b43878e84a6?auto=format&fit=crop&w=900&q=80', 'Areia bentonita de formação rápida de torrões, fácil de limpar e com excelente custo-benefício.', false, true),
  ('p16', 'Petisco Salmão Desidratado 100g', 'Felina', 21.90, null, 'gatos-petiscos', 'https://images.unsplash.com/photo-1518791841217-8f162f1e1131?auto=format&fit=crop&w=900&q=80', 'Cubinhos de salmão desidratado, ricos em ômega 3. Petisco natural e irresistível para gatos.', false, true),
  ('p17', 'Varinha com Pena e Guizo', 'BrincaPet', 19.90, null, 'gatos-brinquedos', 'https://images.unsplash.com/photo-1570824104453-508955ab713e?auto=format&fit=crop&w=900&q=80', 'Brinquedo interativo que estimula o instinto caçador do seu gato e fortalece o vínculo com você.', false, true),
  ('p18', 'Arranhador Torre 60cm', 'CasaPet', 129.90, 99.90, 'gatos-acessorios', 'https://images.unsplash.com/photo-1596854407944-bf87f6fdd49e?auto=format&fit=crop&w=900&q=80', 'Torre com sisal natural, plataforma e brinquedo suspenso. Protege seus móveis e diverte por horas.', false, true),
  ('p19', 'Mistura de Sementes para Calopsita 1kg', 'AveNutri', 32.90, null, 'aves-racoes', 'https://images.unsplash.com/photo-1552728089-57bdde30beb3?auto=format&fit=crop&w=900&q=80', 'Mistura premium de painço, alpiste e girassol selecionados para calopsitas e periquitos.', false, true),
  ('p20', 'Ração Extrusada para Papagaios 1kg', 'AveNutri', 54.90, null, 'aves-racoes', 'https://images.unsplash.com/photo-1522858547137-f1dcec554f55?auto=format&fit=crop&w=900&q=80', 'Alimento extrusado completo para psitacídeos, com frutas e vegetais desidratados.', false, true),
  ('p21', 'Complexo Vitamínico para Aves 100ml', 'AveNutri', 27.90, 22.90, 'aves-acessorios', 'https://images.unsplash.com/photo-1444464666168-49d633b86797?auto=format&fit=crop&w=900&q=80', 'Suplemento vitamínico completo para aves ornamentais. Fortalece o sistema imunológico e a plumagem.', false, true),
  ('p22', 'Ração em Flocos para Peixes Tropicais 100g', 'AquaLife', 24.90, null, 'outros-peixes', 'https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&w=900&q=80', 'Flocos de alta digestibilidade para peixes tropicais ornamentais. Não turva a água.', false, true),
  ('p23', 'Aquário 40 Litros Completo', 'AquaLife', 349.90, 299.90, 'outros-peixes', 'https://images.unsplash.com/photo-1535591273668-578e31182c4f?auto=format&fit=crop&w=900&q=80', 'Kit completo com filtro, luminária LED, termostato e tampa. Pronto para montar seu aquário.', true, true),
  ('p24', 'Condicionador de Água 250ml', 'AquaLife', 29.90, null, 'outros-peixes', 'https://images.unsplash.com/photo-1544552866-d3ed42536cfd?auto=format&fit=crop&w=900&q=80', 'Neutraliza cloro e cloramina, protegendo as brânquias e a pele dos peixes na troca de água.', false, true),
  ('p25', 'Ração para Hamster Premium 500g', 'VidaPet', 22.90, null, 'outros-roedores', 'https://images.unsplash.com/photo-1425082661705-1834bfd09dca?auto=format&fit=crop&w=900&q=80', 'Mistura balanceada de grãos, sementes e vegetais desidratados para hamsters e gerbilos.', false, true),
  ('p26', 'Feno de Capim Timothy 1kg', 'VidaPet', 34.90, null, 'outros-roedores', 'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&w=900&q=80', 'Feno natural de capim timothy, essencial para a digestão e o desgaste dos dentes de coelhos e porquinhos-da-índia.', false, true),
  ('p27', 'Bebedouro Automático 2 Litros', 'CasaPet', 119.90, 99.90, 'ac-comedouros', 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?auto=format&fit=crop&w=900&q=80', 'Bebedouro com filtro de carvão ativado que mantém a água sempre fresca e incentiva a hidratação.', false, true),
  ('p28', 'Comedouro Inox Antiderrapante', 'CasaPet', 39.90, null, 'ac-comedouros', 'https://images.unsplash.com/photo-1546238232-20216dec9f72?auto=format&fit=crop&w=900&q=80', 'Comedouro em aço inoxidável com base antiderrapante. Higiênico e fácil de lavar.', false, true),
  ('p29', 'Cama Nuvem Conforto — Tamanho M', 'CasaPet', 89.90, 69.90, 'ac-diversos', 'https://images.unsplash.com/photo-1541599540903-216a46ca1dc0?auto=format&fit=crop&w=900&q=80', 'Cama macia com enchimento de fibra siliconada e capa lavável. Para cães e gatos de até 10kg.', false, true)
on conflict (id) do nothing;
