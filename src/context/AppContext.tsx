import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { AdminUser, CartItem, Category, Product, Settings, SupabaseStatus } from '../lib/types'
import {
  deleteCategoryRemote,
  deleteProductRemote,
  fetchSupabaseSnapshot,
  loadCategories,
  loadProducts,
  loadSettings,
  loadUsers,
  saveCategories,
  saveProducts,
  saveSettings as persistSettings,
  seedSupabaseDatabase,
  upsertCategoryRemote,
  upsertProductRemote,
  upsertSettingsRemote,
} from '../lib/db'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { effectivePrice } from '../lib/utils'

interface AppContextValue {
  products: Product[]
  categories: Category[]
  settings: Settings
  cart: CartItem[]
  cartCount: number
  cartTotal: number
  addToCart: (productId: string, qty?: number) => void
  removeFromCart: (productId: string) => void
  setQty: (productId: string, qty: number) => void
  clearCart: () => void
  cartOpen: boolean
  setCartOpen: (open: boolean) => void
  selectedProduct: Product | null
  openProduct: (p: Product) => void
  closeProduct: () => void
  saveProduct: (p: Product) => void
  deleteProduct: (id: string) => void
  saveCategory: (c: Category) => void
  deleteCategory: (id: string) => void
  saveSettings: (s: Settings) => void
  user: AdminUser | null
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  logout: () => Promise<void>
  dbStatus: SupabaseStatus
  remoteEmpty: boolean
  refreshFromSupabase: () => Promise<void>
  syncSeedToSupabase: () => Promise<{ ok: boolean; error?: string }>
  toast: string | null
  showToast: (msg: string) => void
  categoryName: (id: string) => string
}

const AppContext = createContext<AppContextValue | null>(null)

const CART_KEY = 'pc_cart_v1'
const SESSION_KEY = 'pc_session_v1'

export function AppProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(() => loadProducts())
  const [categories, setCategories] = useState<Category[]>(() => loadCategories())
  const [settings, setSettings] = useState<Settings>(() => loadSettings())
  const [dbStatus, setDbStatus] = useState<SupabaseStatus>(() =>
    isSupabaseConfigured() ? 'connecting' : 'disabled',
  )
  const [remoteEmpty, setRemoteEmpty] = useState(false)
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY) || '[]')
    } catch {
      return []
    }
  })
  const [cartOpen, setCartOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [user, setUser] = useState<AdminUser | null>(() => {
    try {
      const id = localStorage.getItem(SESSION_KEY)
      if (!id) return null
      return loadUsers().find((u) => u.id === id) ?? null
    } catch {
      return null
    }
  })
  const [toast, setToast] = useState<string | null>(null)
  const toastTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart))
  }, [cart])

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 3200)
  }, [])

  const refreshFromSupabase = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setDbStatus('disabled')
      return
    }
    const snap = await fetchSupabaseSnapshot()
    setDbStatus(snap.status)
    setRemoteEmpty(snap.isEmpty)
    if (snap.categories) setCategories(snap.categories)
    if (snap.products) setProducts(snap.products)
    if (snap.settings) setSettings(snap.settings)
  }, [])

  useEffect(() => {
    void refreshFromSupabase()
  }, [refreshFromSupabase])

  useEffect(() => {
    if (!supabase) return
    let mounted = true

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return
      const sUser = data.session?.user
      if (sUser) {
        setUser({
          id: sUser.id,
          name: String(sUser.user_metadata?.name || sUser.email?.split('@')[0] || 'Administrador'),
          email: sUser.email || '',
          authMode: 'supabase',
        })
      }
    })

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const sUser = session?.user
      if (sUser) {
        localStorage.removeItem(SESSION_KEY)
        setUser({
          id: sUser.id,
          name: String(sUser.user_metadata?.name || sUser.email?.split('@')[0] || 'Administrador'),
          email: sUser.email || '',
          authMode: 'supabase',
        })
        void refreshFromSupabase()
      }
    })

    return () => {
      mounted = false
      sub.subscription.unsubscribe()
    }
  }, [refreshFromSupabase])

  const addToCart = useCallback(
    (productId: string, qty = 1) => {
      setCart((prev) => {
        const found = prev.find((i) => i.productId === productId)
        if (found) return prev.map((i) => (i.productId === productId ? { ...i, qty: i.qty + qty } : i))
        return [...prev, { productId, qty }]
      })
      const prod = products.find((p) => p.id === productId)
      showToast(prod ? `"${prod.name}" adicionado ao carrinho` : 'Produto adicionado ao carrinho')
    },
    [products, showToast],
  )

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((i) => i.productId !== productId))
  }, [])

  const setQty = useCallback((productId: string, qty: number) => {
    setCart((prev) =>
      qty <= 0
        ? prev.filter((i) => i.productId !== productId)
        : prev.map((i) => (i.productId === productId ? { ...i, qty } : i)),
    )
  }, [])

  const clearCart = useCallback(() => setCart([]), [])

  const cartCount = useMemo(() => cart.reduce((s, i) => s + i.qty, 0), [cart])

  const cartTotal = useMemo(
    () =>
      cart.reduce((sum, item) => {
        const prod = products.find((p) => p.id === item.productId)
        return prod ? sum + effectivePrice(prod) * item.qty : sum
      }, 0),
    [cart, products],
  )

  const saveProduct = useCallback(
    (p: Product) => {
      setProducts((prev) => {
        const exists = prev.some((x) => x.id === p.id)
        const next = exists ? prev.map((x) => (x.id === p.id ? p : x)) : [p, ...prev]
        saveProducts(next)
        return next
      })
      if (dbStatus === 'connected') {
        void upsertProductRemote(p).then((err) => {
          if (err) showToast(`Salvo localmente (Supabase: ${err})`)
        })
      }
    },
    [dbStatus, showToast],
  )

  const deleteProduct = useCallback(
    (id: string) => {
      setProducts((prev) => {
        const next = prev.filter((x) => x.id !== id)
        saveProducts(next)
        return next
      })
      removeFromCart(id)
      if (dbStatus === 'connected') {
        void deleteProductRemote(id).then((err) => {
          if (err) showToast(`Excluído localmente (Supabase: ${err})`)
        })
      }
    },
    [dbStatus, removeFromCart, showToast],
  )

  const saveCategory = useCallback(
    (c: Category) => {
      setCategories((prev) => {
        const exists = prev.some((x) => x.id === c.id)
        const next = exists ? prev.map((x) => (x.id === c.id ? c : x)) : [...prev, c]
        saveCategories(next)
        return next
      })
      if (dbStatus === 'connected') {
        void upsertCategoryRemote(c).then((err) => {
          if (err) showToast(`Categoria salva localmente (Supabase: ${err})`)
        })
      }
    },
    [dbStatus, showToast],
  )

  const deleteCategory = useCallback(
    (id: string) => {
      setCategories((prev) => {
        const next = prev.filter((x) => x.id !== id)
        saveCategories(next)
        return next
      })
      if (dbStatus === 'connected') {
        void deleteCategoryRemote(id).then((err) => {
          if (err) showToast(`Excluída localmente (Supabase: ${err})`)
        })
      }
    },
    [dbStatus, showToast],
  )

  const saveSettings = useCallback(
    (s: Settings) => {
      setSettings(s)
      persistSettings(s)
      if (dbStatus === 'connected') {
        void upsertSettingsRemote(s).then((err) => {
          if (err) showToast(`Configurações salvas localmente (Supabase: ${err})`)
        })
      }
    },
    [dbStatus, showToast],
  )

  const syncSeedToSupabase = useCallback(async () => {
    const res = await seedSupabaseDatabase()
    if (res.ok) {
      await refreshFromSupabase()
    }
    return res
  }, [refreshFromSupabase])

  const login = useCallback(
    async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
      const cleanEmail = email.trim()
      if (supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        })
        if (!error && data.user) {
          localStorage.removeItem(SESSION_KEY)
          setUser({
            id: data.user.id,
            name: String(data.user.user_metadata?.name || data.user.email?.split('@')[0] || 'Administrador'),
            email: data.user.email || cleanEmail,
            authMode: 'supabase',
          })
          await refreshFromSupabase()
          return { ok: true }
        }
      }

      const found = loadUsers().find(
        (u) => u.email.toLowerCase() === cleanEmail.toLowerCase() && u.password === password,
      )
      if (found) {
        const localUser: AdminUser = { ...found, authMode: 'local' }
        setUser(localUser)
        localStorage.setItem(SESSION_KEY, found.id)
        return { ok: true }
      }

      return { ok: false, error: 'E-mail ou senha incorretos. Verifique o usuário no Supabase Auth.' }
    },
    [refreshFromSupabase],
  )

  const logout = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut().catch(() => undefined)
    }
    setUser(null)
    localStorage.removeItem(SESSION_KEY)
  }, [])

  const categoryName = useCallback(
    (id: string) => categories.find((c) => c.id === id)?.name ?? 'Geral',
    [categories],
  )

  const value: AppContextValue = {
    products,
    categories,
    settings,
    cart,
    cartCount,
    cartTotal,
    addToCart,
    removeFromCart,
    setQty,
    clearCart,
    cartOpen,
    setCartOpen,
    selectedProduct,
    openProduct: setSelectedProduct,
    closeProduct: () => setSelectedProduct(null),
    saveProduct,
    deleteProduct,
    saveCategory,
    deleteCategory,
    saveSettings,
    user,
    login,
    logout,
    dbStatus,
    remoteEmpty,
    refreshFromSupabase,
    syncSeedToSupabase,
    toast,
    showToast,
    categoryName,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp deve ser usado dentro de <AppProvider>')
  return ctx
}
