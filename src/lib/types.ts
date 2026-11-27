export interface Category {
  id: string
  name: string
  parentId: string | null
  icon: string
  image: string
  order: number
}

export interface Product {
  id: string
  name: string
  brand: string
  price: number
  promoPrice: number | null
  description: string
  image: string
  categoryId: string
  featured: boolean
  active: boolean
  createdAt: number
}

export interface Settings {
  storeName: string
  whatsapp: string
  email: string
  address: string
  hours: string
  instagram: string
  facebook: string
  announcement: string
  logo: string
  tradeName: string
  legalName: string
  cnpj: string
  companySize: string
  legalNature: string
  economicActivity: string
  cnae: string
  openingDate: string
  registeredAddress: string
}

export interface AdminUser {
  id: string
  name: string
  email: string
  password?: string
  authMode?: 'supabase' | 'local'
}

export type SupabaseStatus = 'disabled' | 'connecting' | 'connected' | 'missing_tables' | 'error'

export interface CartItem {
  productId: string
  qty: number
}

export type SortOption = 'relevance' | 'price-asc' | 'price-desc' | 'name-asc'
