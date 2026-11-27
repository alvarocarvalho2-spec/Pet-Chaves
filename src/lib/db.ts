import type { AdminUser, Category, Product, Settings, SupabaseStatus } from './types'
import { supabase } from './supabase'

/**
 * Camada de dados híbrida da Pet Chaves (Supabase + cache local).
 *
 * - Quando VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY estão configuradas,
 *   o site lê e grava diretamente nas tabelas `categories`, `products` e
 *   `store_settings` do Supabase (e envia imagens para o bucket `product-images`).
 * - Mantém um cache local (localStorage) para carregamento instantâneo e
 *   contingência caso as tabelas ainda não tenham sido criadas no Supabase.
 */

const KEYS = {
  products: 'pc_products_v1',
  categories: 'pc_categories_v1',
  settings: 'pc_settings_v5',
  users: 'pc_users_v1',
}

const read = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

const write = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // ignore storage quota errors
  }
}

const U = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`

/* ------------------------------------------------------------------ */
/* Dados de demonstração (produtos fictícios — preços ilustrativos)     */
/* ------------------------------------------------------------------ */

export const seedCategories = (): Category[] => [
  { id: 'caes', name: 'Cães', parentId: null, icon: 'Dog', image: U('photo-1548199973-03cce0bbc87b'), order: 1 },
  { id: 'caes-racoes', name: 'Rações para Cães', parentId: 'caes', icon: 'Bone', image: '', order: 1 },
  { id: 'caes-petiscos', name: 'Petiscos para Cães', parentId: 'caes', icon: 'Cookie', image: '', order: 2 },
  { id: 'caes-brinquedos', name: 'Brinquedos para Cães', parentId: 'caes', icon: 'CircleDot', image: '', order: 3 },
  { id: 'caes-higiene', name: 'Higiene e Cuidados', parentId: 'caes', icon: 'Sparkles', image: '', order: 4 },
  { id: 'caes-acessorios', name: 'Acessórios para Cães', parentId: 'caes', icon: 'Tag', image: '', order: 5 },

  { id: 'gatos', name: 'Gatos', parentId: null, icon: 'Cat', image: U('photo-1514888286974-6c03e2ca1dba'), order: 2 },
  { id: 'gatos-racoes', name: 'Rações para Gatos', parentId: 'gatos', icon: 'Fish', image: '', order: 1 },
  { id: 'gatos-areia', name: 'Areias Sanitárias', parentId: 'gatos', icon: 'Layers', image: '', order: 2 },
  { id: 'gatos-petiscos', name: 'Petiscos para Gatos', parentId: 'gatos', icon: 'Cookie', image: '', order: 3 },
  { id: 'gatos-brinquedos', name: 'Brinquedos para Gatos', parentId: 'gatos', icon: 'Feather', image: '', order: 4 },
  { id: 'gatos-acessorios', name: 'Acessórios para Gatos', parentId: 'gatos', icon: 'Tag', image: '', order: 5 },

  { id: 'aves', name: 'Aves', parentId: null, icon: 'Bird', image: U('photo-1552728089-57bdde30beb3'), order: 3 },
  { id: 'aves-racoes', name: 'Rações e Sementes', parentId: 'aves', icon: 'Wheat', image: '', order: 1 },
  { id: 'aves-acessorios', name: 'Suplementos e Acessórios', parentId: 'aves', icon: 'Pill', image: '', order: 2 },

  { id: 'outros', name: 'Outros Animais', parentId: null, icon: 'Rabbit', image: U('photo-1425082661705-1834bfd09dca'), order: 4 },
  { id: 'outros-peixes', name: 'Peixes', parentId: 'outros', icon: 'Fish', image: '', order: 1 },
  { id: 'outros-roedores', name: 'Roedores', parentId: 'outros', icon: 'Rat', image: '', order: 2 },
  { id: 'outros-geral', name: 'Outros Pets', parentId: 'outros', icon: 'PawPrint', image: '', order: 3 },

  { id: 'acessorios', name: 'Acessórios e Cuidados', parentId: null, icon: 'ShoppingBag', image: U('photo-1601758228041-f3b2795255f1'), order: 5 },
  { id: 'ac-higiene', name: 'Higiene', parentId: 'acessorios', icon: 'Sparkles', image: '', order: 1 },
  { id: 'ac-coleiras', name: 'Coleiras e Guias', parentId: 'acessorios', icon: 'Link', image: '', order: 2 },
  { id: 'ac-comedouros', name: 'Comedouros e Bebedouros', parentId: 'acessorios', icon: 'GlassWater', image: '', order: 3 },
  { id: 'ac-diversos', name: 'Produtos Diversos', parentId: 'acessorios', icon: 'Package', image: '', order: 4 },
]

export const seedProducts = (): Product[] => {
  const now = Date.now()
  const p = (
    id: string,
    name: string,
    brand: string,
    price: number,
    promoPrice: number | null,
    categoryId: string,
    image: string,
    description: string,
    featured = false,
  ): Product => ({ id, name, brand, price, promoPrice, categoryId, image, description, featured, active: true, createdAt: now })

  return [
    p('p01', 'Ração Premium Frango e Arroz — Cães Adultos 10kg', 'NutriPet', 189.9, 159.9, 'caes-racoes', U('photo-1589924691995-400dc9ecc119'), 'Alimento completo e balanceado para cães adultos de todos os portes. Proteína de frango de alta qualidade, arroz e vegetais selecionados para energia e digestão saudável.', true),
    p('p02', 'Ração Filhotes Raças Pequenas 3kg', 'NutriPet', 89.9, null, 'caes-racoes', U('photo-1583337130417-3346a1be7dee'), 'Nutrição especial para filhotes de raças pequenas, com DHA para o desenvolvimento cerebral e cálcio na medida certa para ossos fortes.'),
    p('p03', 'Ração Sênior Salmão e Batata Doce 7,5kg', 'VidaPet', 149.9, null, 'caes-racoes', U('photo-1477884213360-7e9d7dcc1e48'), 'Fórmula leve para cães idosos, com ômega 3 do salmão para articulações saudáveis e controle de peso.'),
    p('p04', 'Bifinho de Carne Bovina 500g', 'CãoFeliz', 24.9, 19.9, 'caes-petiscos', U('photo-1591946614720-90a587da4a36'), 'Petisco macio de carne bovina, ideal para recompensar e treinar seu cão. Sem corantes artificiais.'),
    p('p05', 'Osso Recheado Defumado 300g', 'CãoFeliz', 18.9, null, 'caes-petiscos', U('photo-1552053831-71594a27632d'), 'Osso com recheio saboroso que ajuda na higiene dental e diverte por horas. Supervisione o consumo.'),
    p('p06', 'Bolinha Resistente com Apito', 'BrincaPet', 29.9, null, 'caes-brinquedos', U('photo-1537151625747-768eb6cf92b2'), 'Brinquedo de borracha atóxica com apito interno. Estimula o instinto de caça e alivia o estresse.'),
    p('p07', 'Corda Trançada para Puxar e Morder', 'BrincaPet', 34.9, 27.9, 'caes-brinquedos', U('photo-1548199973-03cce0bbc87b'), 'Corda de algodão trançada com nós reforçados, perfeita para brincadeiras de cabo de guerra e para a saúde dos dentes.'),
    p('p08', 'Shampoo Neutro Hipoalergênico 500ml', 'PetCare', 39.9, null, 'caes-higiene', U('photo-1517849845537-4d257902454a'), 'Limpeza suave para peles sensíveis. pH balanceado, sem parabenos, com aloe vera e aveia.'),
    p('p09', 'Escova Removedora de Pelos Soltos', 'PetCare', 49.9, null, 'caes-higiene', U('photo-1535930891776-0c2dfb7dada1'), 'Remove pelos soltos e reduz a queda em casa. Cabo ergonômico e cerdas de aço inoxidável.'),
    p('p10', 'Loja — Coleira de Nylon Ajustável'.replace('Loja — ', ''), 'PetStyle', 44.9, null, 'caes-acessorios', U('photo-1548767797-d8c844163c4c'), 'Coleira resistente em nylon com fivela de engate rápido e argola em metal para a guia.'),
    p('p11', 'Guia Retrátil 5 Metros', 'PetStyle', 59.9, 49.9, 'caes-acessorios', U('photo-1530281700549-e82e7bf110d6'), 'Guia retrátil com trava de segurança e cordão de alta resistência. Mais liberdade nos passeios.'),
    p('p12', 'Ração Gatos Castrados Frango 7,5kg', 'Felina', 139.9, 119.9, 'gatos-racoes', U('photo-1514888286974-6c03e2ca1dba'), 'Alimento completo para gatos castrados, com controle de peso e saúde urinária. Taurina e ômega 6 para pelagem brilhante.', true),
    p('p13', 'Ração Gatos Filhotes Leite 3kg', 'Felina', 79.9, null, 'gatos-racoes', U('photo-1526336024174-e58f5cdd8e13'), 'Nutrição completa para filhotes até 12 meses, com cálcio e DHA para crescimento saudável.'),
    p('p14', 'Areia Sanitária Sílica Premium 12kg', 'LimpaPet', 69.9, null, 'gatos-areia', U('photo-1573865526739-10659fec78a5'), 'Sílica de alta absorção com controle de odor por até 30 dias. Grãos que não grudam nas patinhas.'),
    p('p15', 'Areia Sanitária Bentonita 20kg', 'LimpaPet', 49.9, 39.9, 'gatos-areia', U('photo-1592194996308-7b43878e84a6'), 'Areia bentonita de formação rápida de torrões, fácil de limpar e com excelente custo-benefício.'),
    p('p16', 'Petisco Salmão Desidratado 100g', 'Felina', 21.9, null, 'gatos-petiscos', U('photo-1518791841217-8f162f1e1131'), 'Cubinhos de salmão desidratado, ricos em ômega 3. Petisco natural e irresistível para gatos.'),
    p('p17', 'Varinha com Pena e Guizo', 'BrincaPet', 19.9, null, 'gatos-brinquedos', U('photo-1570824104453-508955ab713e'), 'Brinquedo interativo que estimula o instinto caçador do seu gato e fortalece o vínculo com você.'),
    p('p18', 'Arranhador Torre 60cm', 'CasaPet', 129.9, 99.9, 'gatos-acessorios', U('photo-1596854407944-bf87f6fdd49e'), 'Torre com sisal natural, plataforma e brinquedo suspenso. Protege seus móveis e diverte por horas.'),
    p('p19', 'Mistura de Sementes para Calopsita 1kg', 'AveNutri', 32.9, null, 'aves-racoes', U('photo-1552728089-57bdde30beb3'), 'Mistura premium de painço, alpiste e girassol selecionados para calopsitas e periquitos.'),
    p('p20', 'Ração Extrusada para Papagaios 1kg', 'AveNutri', 54.9, null, 'aves-racoes', U('photo-1522858547137-f1dcec554f55'), 'Alimento extrusado completo para psitacídeos, com frutas e vegetais desidratados.'),
    p('p21', 'Complexo Vitamínico para Aves 100ml', 'AveNutri', 27.9, 22.9, 'aves-acessorios', U('photo-1444464666168-49d633b86797'), 'Suplemento vitamínico completo para aves ornamentais. Fortalece o sistema imunológico e a plumagem.'),
    p('p22', 'Ração em Flocos para Peixes Tropicais 100g', 'AquaLife', 24.9, null, 'outros-peixes', U('photo-1522069169874-c58ec4b76be5'), 'Flocos de alta digestibilidade para peixes tropicais ornamentais. Não turva a água.'),
    p('p23', 'Aquário 40 Litros Completo', 'AquaLife', 349.9, 299.9, 'outros-peixes', U('photo-1535591273668-578e31182c4f'), 'Kit completo com filtro, luminária LED, termostato e tampa. Pronto para montar seu aquário.', true),
    p('p24', 'Condicionador de Água 250ml', 'AquaLife', 29.9, null, 'outros-peixes', U('photo-1544552866-d3ed42536cfd'), 'Neutraliza cloro e cloramina, protegendo as brânquias e a pele dos peixes na troca de água.'),
    p('p25', 'Ração para Hamster Premium 500g', 'VidaPet', 22.9, null, 'outros-roedores', U('photo-1425082661705-1834bfd09dca'), 'Mistura balanceada de grãos, sementes e vegetais desidratados para hamsters e gerbilos.'),
    p('p26', 'Feno de Capim Timothy 1kg', 'VidaPet', 34.9, null, 'outros-roedores', U('photo-1585110396000-c9ffd4e4b308'), 'Feno natural de capim timothy, essencial para a digestão e o desgaste dos dentes de coelhos e porquinhos-da-índia.'),
    p('p27', 'Bebedouro Automático 2 Litros', 'CasaPet', 119.9, 99.9, 'ac-comedouros', U('photo-1601758228041-f3b2795255f1'), 'Bebedouro com filtro de carvão ativado que mantém a água sempre fresca e incentiva a hidratação.'),
    p('p28', 'Comedouro Inox Antiderrapante', 'CasaPet', 39.9, null, 'ac-comedouros', U('photo-1546238232-20216dec9f72'), 'Comedouro em aço inoxidável com base antiderrapante. Higiênico e fácil de lavar.'),
    p('p29', 'Cama Nuvem Conforto — Tamanho M', 'CasaPet', 89.9, 69.9, 'ac-diversos', U('photo-1541599540903-216a46ca1dc0'), 'Cama macia com enchimento de fibra siliconada e capa lavável. Para cães e gatos de até 10kg.'),
  ]
}

export const defaultSettings = (): Settings => ({
  storeName: 'Pet Chaves',
  whatsapp: '558598296219',
  email: '',
  address: '',
  hours: '',
  instagram: '',
  facebook: '',
  announcement: 'Peça pelo WhatsApp e receba atendimento rápido e personalizado!',
  logo: '/logo.jpg',
  tradeName: 'PET CHAVES RAÇÕES',
  legalName: 'PET CHAVES RACOES PARA ANIMAIS DE ESTIMACAO',
  cnpj: '57.435.055/0001-41',
  companySize: 'Microempresa (ME)',
  legalNature: 'Empresário Individual',
  economicActivity: 'Comércio varejista de animais vivos e de artigos e alimentos para animais de estimação',
  cnae: '47.89-0-04',
  openingDate: '25/09/2024',
  registeredAddress: 'Rua Prata, nº 520, Bairro Nossa Senhora Aparecida, Uberlândia - MG, CEP 38400-622.',
})

export const seedUsers = (): AdminUser[] => [
  { id: 'admin-1', name: 'Administrador', email: 'admin@pet-chaves.com.br', password: 'pet123', authMode: 'local' },
]

/* ------------------------------------------------------------------ */
/* Cache local (inicialização síncrona imediata)                       */
/* ------------------------------------------------------------------ */

export const loadProducts = (): Product[] => {
  const data = read<Product[] | null>(KEYS.products, null)
  if (!data) {
    const seed = seedProducts()
    write(KEYS.products, seed)
    return seed
  }
  return data
}
export const saveProducts = (v: Product[]) => write(KEYS.products, v)

export const loadCategories = (): Category[] => {
  const data = read<Category[] | null>(KEYS.categories, null)
  if (!data) {
    const seed = seedCategories()
    write(KEYS.categories, seed)
    return seed
  }
  return data
}
export const saveCategories = (v: Category[]) => write(KEYS.categories, v)

export const loadSettings = (): Settings => {
  const seed = defaultSettings()
  const data = read<Partial<Settings> | null>(KEYS.settings, null)
  if (!data) {
    write(KEYS.settings, seed)
    return seed
  }
  return { ...seed, ...data }
}
export const saveSettings = (v: Settings) => write(KEYS.settings, v)

export const loadUsers = (): AdminUser[] => {
  const data = read<AdminUser[] | null>(KEYS.users, null)
  if (!data) {
    const seed = seedUsers()
    write(KEYS.users, seed)
    return seed
  }
  return data
}

/* ------------------------------------------------------------------ */
/* Integração com o Supabase (Postgres + Storage)                      */
/* ------------------------------------------------------------------ */

const isMissingTableError = (err: { code?: string; message?: string } | null | undefined): boolean => {
  if (!err) return false
  return err.code === 'PGRST205' || err.code === '42P01' || Boolean(err.message?.includes('schema cache'))
}

const fromCategoryRow = (r: Record<string, unknown>): Category => ({
  id: String(r.id),
  name: String(r.name ?? ''),
  parentId: r.parent_id ? String(r.parent_id) : null,
  icon: String(r.icon || 'PawPrint'),
  image: String(r.image ?? ''),
  order: Number(r.sort_order ?? 0),
})

const toCategoryRow = (c: Category) => ({
  id: c.id,
  name: c.name,
  parent_id: c.parentId || null,
  icon: c.icon || 'PawPrint',
  image: c.image || '',
  sort_order: c.order ?? 0,
})

const fromProductRow = (r: Record<string, unknown>): Product => ({
  id: String(r.id),
  name: String(r.name ?? ''),
  brand: String(r.brand ?? ''),
  price: Number(r.price ?? 0),
  promoPrice: r.promo_price !== null && r.promo_price !== undefined ? Number(r.promo_price) : null,
  description: String(r.description ?? ''),
  image: String(r.image ?? ''),
  categoryId: String(r.category_id ?? ''),
  featured: Boolean(r.featured),
  active: r.active === undefined ? true : Boolean(r.active),
  createdAt: r.created_at ? new Date(String(r.created_at)).getTime() : Date.now(),
})

const toProductRow = (p: Product) => ({
  id: p.id,
  name: p.name,
  brand: p.brand,
  price: p.price,
  promo_price: p.promoPrice ?? null,
  description: p.description || '',
  image: p.image || '',
  category_id: p.categoryId || null,
  featured: Boolean(p.featured),
  active: Boolean(p.active),
  created_at: new Date(p.createdAt || Date.now()).toISOString(),
})

const fromSettingsRow = (r: Record<string, unknown>): Partial<Settings> => {
  const base = defaultSettings()
  return {
    storeName: r.store_name ? String(r.store_name) : base.storeName,
    whatsapp: r.whatsapp ? String(r.whatsapp) : base.whatsapp,
    email: r.email !== undefined && r.email !== null ? String(r.email) : base.email,
    address: r.address !== undefined && r.address !== null ? String(r.address) : base.address,
    hours: r.hours !== undefined && r.hours !== null ? String(r.hours) : base.hours,
    instagram: r.instagram !== undefined && r.instagram !== null ? String(r.instagram) : base.instagram,
    facebook: r.facebook !== undefined && r.facebook !== null ? String(r.facebook) : base.facebook,
    announcement: r.announcement ? String(r.announcement) : base.announcement,
    logo: r.logo ? String(r.logo) : base.logo,
    tradeName: r.trade_name ? String(r.trade_name) : base.tradeName,
    legalName: r.legal_name ? String(r.legal_name) : base.legalName,
    cnpj: r.cnpj ? String(r.cnpj) : base.cnpj,
    companySize: r.company_size ? String(r.company_size) : base.companySize,
    legalNature: r.legal_nature ? String(r.legal_nature) : base.legalNature,
    economicActivity: r.economic_activity ? String(r.economic_activity) : base.economicActivity,
    cnae: r.cnae ? String(r.cnae) : base.cnae,
    openingDate: r.opening_date ? String(r.opening_date) : base.openingDate,
    registeredAddress: r.registered_address ? String(r.registered_address) : base.registeredAddress,
  }
}

const toSettingsRow = (s: Settings) => ({
  id: 1,
  store_name: s.storeName,
  whatsapp: s.whatsapp,
  email: s.email,
  address: s.address,
  hours: s.hours,
  instagram: s.instagram,
  facebook: s.facebook,
  announcement: s.announcement,
  logo: s.logo,
  trade_name: s.tradeName,
  legal_name: s.legalName,
  cnpj: s.cnpj,
  company_size: s.companySize,
  legal_nature: s.legalNature,
  economic_activity: s.economicActivity,
  cnae: s.cnae,
  opening_date: s.openingDate,
  registered_address: s.registeredAddress,
})

export interface RemoteSnapshot {
  status: SupabaseStatus
  isEmpty: boolean
  categories?: Category[]
  products?: Product[]
  settings?: Settings
  errorMessage?: string
}

export async function fetchSupabaseSnapshot(): Promise<RemoteSnapshot> {
  if (!supabase) return { status: 'disabled', isEmpty: false }

  try {
    const [catsRes, prodsRes, setRes] = await Promise.all([
      supabase.from('categories').select('*').order('sort_order', { ascending: true }),
      supabase.from('products').select('*').order('created_at', { ascending: false }),
      supabase.from('store_settings').select('*').eq('id', 1).maybeSingle(),
    ])

    if (isMissingTableError(catsRes.error) || isMissingTableError(prodsRes.error) || isMissingTableError(setRes.error)) {
      return { status: 'missing_tables', isEmpty: true }
    }

    if (catsRes.error || prodsRes.error || setRes.error) {
      const msg = catsRes.error?.message || prodsRes.error?.message || setRes.error?.message || 'Erro ao consultar Supabase'
      return { status: 'error', isEmpty: false, errorMessage: msg }
    }

    const catRows = (catsRes.data ?? []) as Record<string, unknown>[]
    const prodRows = (prodsRes.data ?? []) as Record<string, unknown>[]
    const setRow = setRes.data as Record<string, unknown> | null

    const isEmpty = catRows.length === 0 && prodRows.length === 0
    const categories = catRows.length > 0 ? catRows.map(fromCategoryRow) : undefined
    const products = catRows.length > 0 || prodRows.length > 0 ? prodRows.map(fromProductRow) : undefined
    const settings = setRow ? { ...defaultSettings(), ...fromSettingsRow(setRow) } : undefined

    if (categories) saveCategories(categories)
    if (products) saveProducts(products)
    if (settings) saveSettings(settings)

    return { status: 'connected', isEmpty, categories, products, settings }
  } catch (err) {
    return {
      status: 'error',
      isEmpty: false,
      errorMessage: err instanceof Error ? err.message : 'Falha de rede ao conectar ao Supabase',
    }
  }
}

export async function upsertProductRemote(p: Product): Promise<string | null> {
  if (!supabase) return null
  const { error } = await supabase.from('products').upsert(toProductRow(p), { onConflict: 'id' })
  return error ? error.message : null
}

export async function deleteProductRemote(id: string): Promise<string | null> {
  if (!supabase) return null
  const { error } = await supabase.from('products').delete().eq('id', id)
  return error ? error.message : null
}

export async function upsertCategoryRemote(c: Category): Promise<string | null> {
  if (!supabase) return null
  const { error } = await supabase.from('categories').upsert(toCategoryRow(c), { onConflict: 'id' })
  return error ? error.message : null
}

export async function deleteCategoryRemote(id: string): Promise<string | null> {
  if (!supabase) return null
  const { error } = await supabase.from('categories').delete().eq('id', id)
  return error ? error.message : null
}

export async function upsertSettingsRemote(s: Settings): Promise<string | null> {
  if (!supabase) return null
  const { error } = await supabase.from('store_settings').upsert(toSettingsRow(s), { onConflict: 'id' })
  return error ? error.message : null
}

export async function seedSupabaseDatabase(): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase não configurado.' }

  const allCats = seedCategories()
  const roots = allCats.filter((c) => !c.parentId).map(toCategoryRow)
  const children = allCats.filter((c) => c.parentId).map(toCategoryRow)

  const r1 = await supabase.from('categories').upsert(roots, { onConflict: 'id' })
  if (r1.error) return { ok: false, error: r1.error.message }

  const r2 = await supabase.from('categories').upsert(children, { onConflict: 'id' })
  if (r2.error) return { ok: false, error: r2.error.message }

  const r3 = await supabase.from('products').upsert(seedProducts().map(toProductRow), { onConflict: 'id' })
  if (r3.error) return { ok: false, error: r3.error.message }

  const r4 = await supabase.from('store_settings').upsert(toSettingsRow(defaultSettings()), { onConflict: 'id' })
  if (r4.error) return { ok: false, error: r4.error.message }

  return { ok: true }
}

export async function uploadImageFile(file: File, folder = 'produtos'): Promise<string> {
  if (supabase) {
    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
    const safeExt = ext.replace(/[^a-z0-9]/g, '') || 'jpg'
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${safeExt}`
    const { error } = await supabase.storage.from('product-images').upload(path, file, {
      cacheControl: '3600',
      upsert: true,
    })
    if (!error) {
      const { data } = supabase.storage.from('product-images').getPublicUrl(path)
      if (data?.publicUrl) return data.publicUrl
    }
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Falha ao ler imagem'))
    reader.readAsDataURL(file)
  })
}
