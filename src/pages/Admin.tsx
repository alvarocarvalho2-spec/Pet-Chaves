import { useMemo, useState } from 'react'
import { Link, Navigate, NavLink, Outlet, Route, Routes, useNavigate } from 'react-router-dom'
import {
  BadgePercent,
  Building2,
  Database,
  Eye,
  LayoutDashboard,
  LogOut,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Settings as SettingsIcon,
  Store,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Logo, WhatsAppIcon } from '../components/ui'
import { CategoryIcon } from '../components/HomeSections'
import { uploadImageFile } from '../lib/db'
import { supabaseProjectUrl } from '../lib/supabase'
import { discountPct, effectivePrice, formatBRL, imgHandler, uid } from '../lib/utils'
import type { Category, Product, Settings } from '../lib/types'

/* ------------------------------- LOGIN ------------------------------- */

export function AdminLogin() {
  const { login, user } = useApp()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to="/admin" replace />

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!email.trim() || !password) {
      setError('Preencha e-mail e senha.')
      return
    }
    setLoading(true)
    const res = await login(email, password)
    setLoading(false)
    if (res.ok) navigate('/admin')
    else setError(res.error || 'E-mail ou senha incorretos. Tente novamente.')
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-800 to-brand-600 px-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-soft animate-fade-up">
        <div className="flex flex-col items-center text-center">
          <Logo className="h-20 w-20" />
          <h1 className="font-display mt-4 text-2xl font-bold text-stone-900">Painel Administrativo</h1>
          <p className="mt-1 text-sm text-stone-500">Gerencie produtos, categorias, ofertas e configurações da loja.</p>
        </div>

        <form onSubmit={submit} className="mt-6 flex flex-col gap-4">
          <div>
            <label className="mb-1 block text-sm font-semibold text-stone-700">E-mail</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@pet-chaves.com.br"
              className="w-full rounded-xl border border-stone-200 px-4 py-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-stone-700">Senha</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-stone-200 px-4 py-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
          </div>
          {error && (
            <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600">{error}</p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="rounded-full bg-brand-600 py-3 font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
          >
            {loading ? 'Entrando...' : 'Entrar no painel'}
          </button>
        </form>

        <div className="mt-5 rounded-2xl bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800">
          <strong>Acesso Supabase Auth:</strong> entre com o e-mail e senha criados em{' '}
          <em>Authentication → Users</em> no painel do Supabase. (Para pré-visualização local, também funciona{' '}
          <code className="font-mono">admin@pet-chaves.com.br</code> · <code className="font-mono">pet123</code>.)
        </div>

        <Link to="/" className="mt-4 block text-center text-sm font-medium text-brand-700 hover:underline">
          ← Voltar para a loja
        </Link>
      </div>
    </div>
  )
}

/* ------------------------------ LAYOUT ------------------------------- */

export function AdminLayout() {
  const { user, logout, dbStatus } = useApp()
  const navigate = useNavigate()
  if (!user) return <Navigate to="/admin/login" replace />

  const statusBadge =
    dbStatus === 'connected'
      ? { dot: 'bg-emerald-400', text: 'Supabase conectado' }
      : dbStatus === 'missing_tables'
        ? { dot: 'bg-amber-400', text: 'Supabase: criar tabelas' }
        : dbStatus === 'connecting'
          ? { dot: 'bg-sky-400', text: 'Conectando...' }
          : { dot: 'bg-stone-400', text: 'Modo local' }

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
      isActive ? 'bg-brand-600 text-white' : 'text-brand-100 hover:bg-white/10 hover:text-white'
    }`

  return (
    <div className="flex min-h-screen bg-stone-100">
      <aside className="hidden w-64 shrink-0 flex-col bg-brand-900 p-5 md:flex">
        <div className="flex items-center gap-3 px-2">
          <Logo className="h-11 w-11" />
          <div>
            <p className="font-display font-bold text-white">Pet Chaves</p>
            <p className="text-[11px] uppercase tracking-widest text-accent-400">Administração</p>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs text-brand-100">
          <span className={`h-2 w-2 shrink-0 rounded-full ${statusBadge.dot}`} />
          <span className="truncate">{statusBadge.text}</span>
        </div>

        <nav className="mt-6 flex flex-col gap-1">
          <NavLink to="/admin" end className={linkCls}>
            <LayoutDashboard className="h-5 w-5" /> Visão geral
          </NavLink>
          <NavLink to="/admin/produtos" className={linkCls}>
            <Package className="h-5 w-5" /> Produtos
          </NavLink>
          <NavLink to="/admin/categorias" className={linkCls}>
            <CategoryIcon name="PawPrint" className="h-5 w-5" /> Categorias
          </NavLink>
          <NavLink to="/admin/ofertas" className={linkCls}>
            <BadgePercent className="h-5 w-5" /> Ofertas
          </NavLink>
          <NavLink to="/admin/configuracoes" className={linkCls}>
            <SettingsIcon className="h-5 w-5" /> Configurações
          </NavLink>
        </nav>

        <div className="mt-auto flex flex-col gap-1">
          <Link to="/" className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-brand-100 hover:bg-white/10 hover:text-white">
            <Eye className="h-5 w-5" /> Ver loja
          </Link>
          <button
            onClick={() => {
              void logout().then(() => navigate('/admin/login'))
            }}
            className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-brand-100 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-5 w-5" /> Sair
          </button>
          <p className="mt-3 px-2 text-xs text-brand-300">Logado como {user.name}</p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between bg-white px-4 py-3 shadow-sm md:hidden">
          <div className="flex items-center gap-2">
            <Logo className="h-9 w-9" />
            <span className="font-display font-bold text-brand-800">Pet Chaves · Admin</span>
          </div>
          <button
            onClick={() => {
              void logout().then(() => navigate('/admin/login'))
            }}
            className="flex items-center gap-1.5 rounded-full bg-stone-100 px-3 py-2 text-sm font-medium text-stone-600"
          >
            <LogOut className="h-4 w-4" /> Sair
          </button>
        </header>

        <nav className="flex gap-1 overflow-x-auto bg-white px-4 py-2 shadow-sm md:hidden">
          {[
            { to: '/admin', label: 'Visão geral', end: true },
            { to: '/admin/produtos', label: 'Produtos' },
            { to: '/admin/categorias', label: 'Categorias' },
            { to: '/admin/ofertas', label: 'Ofertas' },
            { to: '/admin/configuracoes', label: 'Configurações' },
          ].map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `shrink-0 rounded-full px-3.5 py-2 text-sm font-medium ${
                  isActive ? 'bg-brand-600 text-white' : 'bg-stone-100 text-stone-600'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

/* ----------------------------- DASHBOARD ----------------------------- */

export function AdminDashboard() {
  const { products, categories, settings, dbStatus, remoteEmpty, user, syncSeedToSupabase, refreshFromSupabase, showToast } = useApp()
  const [seeding, setSeeding] = useState(false)
  const active = products.filter((p) => p.active)
  const offers = products.filter((p) => p.promoPrice && p.promoPrice < p.price)
  const featured = products.filter((p) => p.featured && p.active)
  const recent = [...products].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5)

  const handleSeed = async () => {
    setSeeding(true)
    const res = await syncSeedToSupabase()
    setSeeding(false)
    if (res.ok) showToast('Catálogo inicial enviado ao Supabase com sucesso!')
    else showToast(`Erro ao enviar ao Supabase: ${res.error ?? 'verifique permissões RLS'}`)
  }

  const stats = [
    { label: 'Produtos cadastrados', value: products.length, icon: <Package className="h-6 w-6" />, color: 'bg-brand-600' },
    { label: 'Produtos ativos', value: active.length, icon: <Eye className="h-6 w-6" />, color: 'bg-emerald-500' },
    { label: 'Em oferta', value: offers.length, icon: <BadgePercent className="h-6 w-6" />, color: 'bg-red-500' },
    { label: 'Categorias', value: categories.length, icon: <CategoryIcon name="PawPrint" className="h-6 w-6" />, color: 'bg-accent-500' },
  ]

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-stone-900">Visão geral</h1>
      <p className="mt-1 text-sm text-stone-500">Resumo da loja {settings.storeName}.</p>

      <div className="mt-4 rounded-3xl bg-white p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
              <Database className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-sm font-bold text-stone-900">
                Banco de dados Supabase{' '}
                <span
                  className={`ml-1.5 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    dbStatus === 'connected'
                      ? 'bg-emerald-100 text-emerald-700'
                      : dbStatus === 'missing_tables'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-stone-100 text-stone-600'
                  }`}
                >
                  {dbStatus === 'connected'
                    ? 'Conectado'
                    : dbStatus === 'missing_tables'
                      ? 'Tabelas pendentes'
                      : dbStatus === 'connecting'
                        ? 'Conectando...'
                        : 'Modo local'}
                </span>
              </p>
              <p className="text-xs text-stone-500">
                {dbStatus === 'connected'
                  ? `Sincronizado com ${supabaseProjectUrl}`
                  : dbStatus === 'missing_tables'
                    ? 'Chaves configuradas! Execute o script supabase/schema.sql no SQL Editor do painel Supabase para criar as tabelas.'
                    : 'Operando com armazenamento local.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {dbStatus === 'connected' && remoteEmpty && user?.authMode === 'supabase' && (
              <button
                type="button"
                disabled={seeding}
                onClick={() => void handleSeed()}
                className="rounded-full bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
              >
                {seeding ? 'Enviando...' : 'Enviar catálogo inicial ao Supabase'}
              </button>
            )}
            <button
              type="button"
              onClick={() => void refreshFromSupabase().then(() => showToast('Status atualizado!'))}
              className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-200"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Atualizar
            </button>
          </div>
        </div>

        {user?.authMode === 'local' && dbStatus === 'connected' && (
          <p className="mt-3 rounded-xl bg-amber-50 px-3.5 py-2 text-xs text-amber-800">
            Você entrou com a conta local de demonstração. Para gravar alterações no Supabase com Row Level Security,
            saia e entre com um usuário criado em <strong>Authentication → Users</strong> no painel do Supabase.
          </p>
        )}
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-3xl bg-white p-5 shadow-card">
            <span className={`flex h-11 w-11 items-center justify-center rounded-2xl text-white ${s.color}`}>{s.icon}</span>
            <p className="font-display mt-3 text-3xl font-bold text-stone-900">{s.value}</p>
            <p className="text-sm text-stone-500">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-3xl bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-stone-900">Produtos recentes</h2>
            <Link to="/admin/produtos" className="text-sm font-semibold text-brand-700 hover:underline">
              Gerenciar →
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-stone-100">
            {recent.map((p) => (
              <li key={p.id} className="flex items-center gap-3 py-2.5">
                <img src={p.image} alt="" onError={imgHandler(p.id)} className="h-11 w-11 rounded-xl object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-stone-800">{p.name}</p>
                  <p className="text-xs text-stone-400">{p.brand}</p>
                </div>
                <span className="text-sm font-bold text-brand-700">{formatBRL(effectivePrice(p))}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-3xl bg-brand-800 p-5 text-white shadow-card">
            <h2 className="font-display flex items-center gap-2 font-bold">
              <WhatsAppIcon className="h-5 w-5 text-[#25D366]" /> Pedidos pelo WhatsApp
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-brand-100">
              Os pedidos do carrinho chegam no número <strong>{settings.whatsapp}</strong>. Você pode alterar esse
              número em <Link to="/admin/configuracoes" className="font-semibold text-accent-300 underline">Configurações</Link>.
            </p>
          </div>
          <div className="rounded-3xl bg-white p-5 shadow-card">
            <h2 className="font-display font-bold text-stone-900">Ações rápidas</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link to="/admin/produtos" className="flex items-center gap-2 rounded-full bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
                <Plus className="h-4 w-4" /> Novo produto
              </Link>
              <Link to="/admin/ofertas" className="flex items-center gap-2 rounded-full bg-red-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-600">
                <BadgePercent className="h-4 w-4" /> Criar oferta
              </Link>
              <Link to="/admin/categorias" className="flex items-center gap-2 rounded-full bg-stone-100 px-4 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-200">
                <CategoryIcon name="PawPrint" className="h-4 w-4" /> Nova categoria
              </Link>
            </div>
            <p className="mt-4 text-xs text-stone-400">
              {featured.length} produto(s) marcado(s) como destaque aparecem na página inicial.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------ PRODUTOS ------------------------------ */

const emptyProduct = (): Product => ({
  id: uid(),
  name: '',
  brand: '',
  price: 0,
  promoPrice: null,
  description: '',
  image: '',
  categoryId: '',
  featured: false,
  active: true,
  createdAt: Date.now(),
})

export function AdminProducts() {
  const { products, categories, saveProduct, deleteProduct, showToast } = useApp()
  const [editing, setEditing] = useState<Product | null>(null)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')

  const filtered = useMemo(
    () =>
      products.filter(
        (p) =>
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          p.brand.toLowerCase().includes(search.toLowerCase()),
      ),
    [products, search],
  )

  const catName = (id: string) => categories.find((c) => c.id === id)?.name ?? '—'

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing) return
    setError('')
    if (!editing.name.trim()) return setError('Informe o nome do produto.')
    if (!editing.brand.trim()) return setError('Informe a marca.')
    if (!editing.categoryId) return setError('Selecione uma categoria.')
    if (!editing.price || editing.price <= 0) return setError('Informe um preço válido maior que zero.')
    if (editing.promoPrice && editing.promoPrice >= editing.price)
      return setError('O preço promocional deve ser menor que o preço normal.')
    if (!editing.image.trim()) return setError('Informe a URL da imagem ou envie uma foto.')
    saveProduct({ ...editing, price: Number(editing.price), promoPrice: editing.promoPrice ? Number(editing.promoPrice) : null })
    showToast('Produto salvo com sucesso!')
    setEditing(null)
  }

  const onImageFile = async (file: File | undefined) => {
    if (!file || !editing) return
    const url = await uploadImageFile(file, 'produtos')
    setEditing((prev) => (prev ? { ...prev, image: url } : prev))
  }

  const field = 'w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100'
  const label = 'mb-1 block text-sm font-semibold text-stone-700'

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-stone-900">Produtos</h1>
          <p className="mt-1 text-sm text-stone-500">{products.length} produto(s) cadastrado(s).</p>
        </div>
        <button
          onClick={() => setEditing(emptyProduct())}
          className="flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" /> Novo produto
        </button>
      </div>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Buscar por nome ou marca..."
        className="mt-5 w-full max-w-md rounded-full border border-stone-200 bg-white px-5 py-2.5 text-sm outline-none focus:border-brand-500"
      />

      <div className="mt-4 overflow-x-auto rounded-3xl bg-white shadow-card">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-stone-100 text-left text-xs uppercase tracking-wider text-stone-400">
              <th className="px-4 py-3">Produto</th>
              <th className="px-4 py-3">Categoria</th>
              <th className="px-4 py-3">Preço</th>
              <th className="px-4 py-3">Destaque</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id} className="border-b border-stone-50 hover:bg-brand-50/40">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img src={p.image} alt="" onError={imgHandler(p.id)} className="h-12 w-12 rounded-xl object-cover" />
                    <div className="min-w-0">
                      <p className="max-w-[260px] truncate font-semibold text-stone-800">{p.name}</p>
                      <p className="text-xs text-stone-400">{p.brand}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-stone-600">{catName(p.categoryId)}</td>
                <td className="px-4 py-3">
                  {p.promoPrice && p.promoPrice < p.price ? (
                    <>
                      <span className="font-bold text-red-500">{formatBRL(p.promoPrice)}</span>
                      <span className="ml-1.5 text-xs text-stone-400 line-through">{formatBRL(p.price)}</span>
                    </>
                  ) : (
                    <span className="font-bold text-brand-700">{formatBRL(p.price)}</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => {
                      saveProduct({ ...p, featured: !p.featured })
                      showToast(p.featured ? 'Removido dos destaques' : 'Marcado como destaque')
                    }}
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      p.featured ? 'bg-accent-500 text-white' : 'bg-stone-100 text-stone-500'
                    }`}
                  >
                    {p.featured ? 'Sim' : 'Não'}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => {
                      saveProduct({ ...p, active: !p.active })
                      showToast(p.active ? 'Produto desativado' : 'Produto ativado')
                    }}
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      p.active ? 'bg-brand-100 text-brand-700' : 'bg-stone-100 text-stone-500'
                    }`}
                  >
                    {p.active ? 'Ativo' : 'Inativo'}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <button
                      onClick={() => setEditing({ ...p })}
                      className="rounded-full p-2 text-stone-500 hover:bg-brand-100 hover:text-brand-700"
                      aria-label="Editar"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (window.confirm(`Excluir "${p.name}"? Esta ação não pode ser desfeita.`)) {
                          deleteProduct(p.id)
                          showToast('Produto excluído')
                        }
                      }}
                      className="rounded-full p-2 text-stone-500 hover:bg-red-50 hover:text-red-500"
                      aria-label="Excluir"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="px-4 py-10 text-center text-sm text-stone-400">Nenhum produto encontrado.</p>
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 animate-fade-in sm:items-center sm:p-4" onClick={() => setEditing(null)}>
          <form
            onSubmit={submit}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white p-6 shadow-soft animate-fade-up sm:rounded-3xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-stone-900">
                {products.some((p) => p.id === editing.id) ? 'Editar produto' : 'Novo produto'}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="rounded-full p-2 text-stone-500 hover:bg-stone-100" aria-label="Fechar">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={label}>Nome do produto *</label>
                <input className={field} value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} placeholder="Ex.: Ração Premium Frango 10kg" />
              </div>
              <div>
                <label className={label}>Marca *</label>
                <input className={field} value={editing.brand} onChange={(e) => setEditing({ ...editing, brand: e.target.value })} placeholder="Ex.: NutriPet" />
              </div>
              <div>
                <label className={label}>Categoria *</label>
                <select className={field} value={editing.categoryId} onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })}>
                  <option value="">Selecione...</option>
                  {categories
                    .filter((c) => c.parentId)
                    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {categories.find((p) => p.id === c.parentId)?.name} › {c.name}
                      </option>
                    ))}
                  {categories
                    .filter((c) => !c.parentId)
                    .map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                </select>
              </div>
              <div>
                <label className={label}>Preço (R$) *</label>
                <input type="number" step="0.01" min="0" className={field} value={editing.price || ''} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })} />
              </div>
              <div>
                <label className={label}>Preço promocional (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  className={field}
                  value={editing.promoPrice ?? ''}
                  onChange={(e) => setEditing({ ...editing, promoPrice: e.target.value ? Number(e.target.value) : null })}
                  placeholder="Opcional"
                />
              </div>
              <div className="sm:col-span-2">
                <label className={label}>Descrição</label>
                <textarea className={field} rows={3} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} placeholder="Descreva o produto em 1 ou 2 frases..." />
              </div>
              <div className="sm:col-span-2">
                <label className={label}>Imagem do produto *</label>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <input className={field} value={editing.image.startsWith('data:') ? '' : editing.image} onChange={(e) => setEditing({ ...editing, image: e.target.value })} placeholder="URL da imagem (https://...)" />
                  <label className="flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-stone-100 px-4 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-200">
                    <Upload className="h-4 w-4" /> Enviar foto
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => onImageFile(e.target.files?.[0])} />
                  </label>
                </div>
                {editing.image && (
                  <img src={editing.image} alt="Prévia" onError={imgHandler(editing.id)} className="mt-3 h-32 w-44 rounded-2xl object-cover" />
                )}
              </div>
              <label className="flex items-center gap-2 text-sm font-medium text-stone-700">
                <input type="checkbox" checked={editing.featured} onChange={(e) => setEditing({ ...editing, featured: e.target.checked })} className="h-4 w-4 accent-brand-600" />
                Produto em destaque (página inicial)
              </label>
              <label className="flex items-center gap-2 text-sm font-medium text-stone-700">
                <input type="checkbox" checked={editing.active} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} className="h-4 w-4 accent-brand-600" />
                Produto ativo (visível no catálogo)
              </label>
            </div>

            {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600">{error}</p>}

            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setEditing(null)} className="rounded-full px-5 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-100">
                Cancelar
              </button>
              <button type="submit" className="rounded-full bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
                Salvar produto
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

/* ----------------------------- CATEGORIAS ----------------------------- */

const ICON_OPTIONS = ['Dog', 'Cat', 'Bird', 'Rabbit', 'Fish', 'Bone', 'Cookie', 'CircleDot', 'Sparkles', 'Tag', 'Layers', 'Feather', 'Wheat', 'Pill', 'Rat', 'PawPrint', 'ShoppingBag', 'GlassWater', 'Package']

export function AdminCategories() {
  const { categories, products, saveCategory, deleteCategory, showToast } = useApp()
  const [editing, setEditing] = useState<Category | null>(null)
  const [error, setError] = useState('')

  const mains = categories.filter((c) => !c.parentId).sort((a, b) => a.order - b.order)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing) return
    setError('')
    if (!editing.name.trim()) return setError('Informe o nome da categoria.')
    if (editing.parentId === editing.id) return setError('Uma categoria não pode ser subcategoria de si mesma.')
    saveCategory({ ...editing, order: editing.order || 99 })
    showToast('Categoria salva com sucesso!')
    setEditing(null)
  }

  const field = 'w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100'
  const label = 'mb-1 block text-sm font-semibold text-stone-700'

  const renderRow = (cat: Category, indent = false) => {
    const count = products.filter((p) => p.categoryId === cat.id).length
    return (
      <li key={cat.id} className={`flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-card ${indent ? 'ml-6' : ''}`}>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
          <CategoryIcon name={cat.icon} className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-stone-800">{cat.name}</p>
          <p className="text-xs text-stone-400">{count} produto(s) nesta categoria</p>
        </div>
        <button onClick={() => setEditing({ ...cat })} className="rounded-full p-2 text-stone-500 hover:bg-brand-100 hover:text-brand-700" aria-label="Editar">
          <Pencil className="h-4 w-4" />
        </button>
        <button
          onClick={() => {
            if (window.confirm(`Excluir a categoria "${cat.name}"?`)) {
              deleteCategory(cat.id)
              showToast('Categoria excluída')
            }
          }}
          className="rounded-full p-2 text-stone-500 hover:bg-red-50 hover:text-red-500"
          aria-label="Excluir"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </li>
    )
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-stone-900">Categorias</h1>
          <p className="mt-1 text-sm text-stone-500">Organize o catálogo em departamentos e subcategorias.</p>
        </div>
        <button
          onClick={() => setEditing({ id: uid(), name: '', parentId: null, icon: 'PawPrint', image: '', order: 99 })}
          className="flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" /> Nova categoria
        </button>
      </div>

      <ul className="mt-6 flex flex-col gap-3">
        {mains.map((cat) => (
          <li key={cat.id} className="flex flex-col gap-3">
            {renderRow(cat)}
            {categories
              .filter((c) => c.parentId === cat.id)
              .sort((a, b) => a.order - b.order)
              .map((sub) => renderRow(sub, true))}
          </li>
        ))}
      </ul>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 animate-fade-in sm:items-center sm:p-4" onClick={() => setEditing(null)}>
          <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-t-3xl bg-white p-6 shadow-soft animate-fade-up sm:rounded-3xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-stone-900">
                {categories.some((c) => c.id === editing.id) ? 'Editar categoria' : 'Nova categoria'}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="rounded-full p-2 text-stone-500 hover:bg-stone-100" aria-label="Fechar">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-5 flex flex-col gap-4">
              <div>
                <label className={label}>Nome *</label>
                <input className={field} value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} placeholder="Ex.: Rações para Cães" />
              </div>
              <div>
                <label className={label}>Categoria principal (opcional)</label>
                <select className={field} value={editing.parentId || ''} onChange={(e) => setEditing({ ...editing, parentId: e.target.value || null })}>
                  <option value="">Nenhuma — é uma categoria principal</option>
                  {mains
                    .filter((c) => c.id !== editing.id)
                    .map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                </select>
              </div>
              <div>
                <label className={label}>Ícone</label>
                <div className="flex flex-wrap gap-2">
                  {ICON_OPTIONS.map((icon) => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => setEditing({ ...editing, icon })}
                      className={`flex h-11 w-11 items-center justify-center rounded-xl border ${
                        editing.icon === icon ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-stone-200 text-stone-500'
                      }`}
                      title={icon}
                    >
                      <CategoryIcon name={icon} className="h-5 w-5" />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className={label}>Ordem de exibição</label>
                <input type="number" className={field} value={editing.order} onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) })} />
              </div>
            </div>
            {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600">{error}</p>}
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setEditing(null)} className="rounded-full px-5 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-100">
                Cancelar
              </button>
              <button type="submit" className="rounded-full bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
                Salvar categoria
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

/* ------------------------------- OFERTAS ------------------------------- */

export function AdminOffers() {
  const { products, saveProduct, showToast } = useApp()
  const [drafts, setDrafts] = useState<Record<string, string>>({})

  const offers = products.filter((p) => p.promoPrice && p.promoPrice < p.price)
  const regular = products.filter((p) => !(p.promoPrice && p.promoPrice < p.price))

  const saveOffer = (p: Product) => {
    const raw = drafts[p.id]
    const value = raw === undefined ? p.promoPrice : raw === '' ? null : Number(raw)
    if (value !== null && (!value || value <= 0)) {
      showToast('Informe um valor promocional válido.')
      return
    }
    if (value !== null && value >= p.price) {
      showToast('O preço promocional deve ser menor que o preço normal.')
      return
    }
    saveProduct({ ...p, promoPrice: value })
    showToast(value ? 'Oferta ativada!' : 'Oferta removida.')
  }

  const row = (p: Product, isOffer: boolean) => {
    const pct = isOffer ? discountPct(p.price, p.promoPrice) : 0
    return (
      <li key={p.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-card">
        <img src={p.image} alt="" onError={imgHandler(p.id)} className="h-12 w-12 rounded-xl object-cover" />
        <div className="min-w-0 flex-1 basis-48">
          <p className="truncate text-sm font-semibold text-stone-800">{p.name}</p>
          <p className="text-xs text-stone-400">
            Preço normal: <span className="line-through">{formatBRL(p.price)}</span>
            {isOffer && <span className="ml-2 rounded-full bg-red-100 px-2 py-0.5 font-bold text-red-600">-{pct}%</span>}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-stone-400">R$</span>
          <input
            type="number"
            step="0.01"
            min="0"
            placeholder="Promoção"
            defaultValue={p.promoPrice ?? ''}
            onChange={(e) => setDrafts((d) => ({ ...d, [p.id]: e.target.value }))}
            className="w-28 rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
          />
          <button
            onClick={() => saveOffer(p)}
            className={`rounded-full px-4 py-2 text-sm font-semibold text-white ${isOffer ? 'bg-stone-700 hover:bg-stone-800' : 'bg-red-500 hover:bg-red-600'}`}
          >
            {isOffer ? 'Atualizar' : 'Ativar oferta'}
          </button>
          {isOffer && (
            <button
              onClick={() => {
                saveProduct({ ...p, promoPrice: null })
                showToast('Oferta desativada.')
              }}
              className="rounded-full bg-stone-100 px-4 py-2 text-sm font-semibold text-stone-600 hover:bg-stone-200"
            >
              Desativar
            </button>
          )}
        </div>
      </li>
    )
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-stone-900">Ofertas e promoções</h1>
      <p className="mt-1 text-sm text-stone-500">
        Defina preços promocionais. Produtos em oferta aparecem na seção de ofertas da página inicial e no filtro
        “Somente ofertas” do catálogo.
      </p>

      <h2 className="font-display mt-8 text-lg font-bold text-red-500">Ofertas ativas ({offers.length})</h2>
      <ul className="mt-3 flex flex-col gap-3">
        {offers.map((p) => row(p, true))}
        {offers.length === 0 && <li className="rounded-2xl bg-white px-4 py-8 text-center text-sm text-stone-400 shadow-card">Nenhuma oferta ativa no momento.</li>}
      </ul>

      <h2 className="font-display mt-8 text-lg font-bold text-stone-900">Criar oferta ({regular.length})</h2>
      <ul className="mt-3 flex flex-col gap-3">
        {regular.map((p) => row(p, false))}
      </ul>
    </div>
  )
}

/* ---------------------------- CONFIGURAÇÕES ---------------------------- */

export function AdminSettings() {
  const { settings, saveSettings, showToast } = useApp()
  const [form, setForm] = useState<Settings>(settings)
  const [error, setError] = useState('')

  const set = (k: keyof Settings, v: string) => setForm((f) => ({ ...f, [k]: v }))

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const digits = form.whatsapp.replace(/\D/g, '')
    if (digits.length < 10) return setError('Informe o WhatsApp completo com DDD (ex.: 558598296219).')
    if (!form.storeName.trim()) return setError('Informe o nome da loja.')
    saveSettings({ ...form, whatsapp: digits })
    showToast('Configurações salvas!')
  }

  const onLogoFile = async (file: File | undefined) => {
    if (!file) return
    const url = await uploadImageFile(file, 'logo')
    set('logo', url)
  }

  const field = 'w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100'
  const label = 'mb-1 block text-sm font-semibold text-stone-700'

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-stone-900">Configurações da loja</h1>
      <p className="mt-1 text-sm text-stone-500">Informações exibidas no site e usadas no carrinho/WhatsApp.</p>

      <form onSubmit={submit} className="mt-6 grid max-w-3xl gap-5 rounded-3xl bg-white p-6 shadow-card lg:grid-cols-2">
        <div>
          <label className={label}>Nome da loja</label>
          <input className={field} value={form.storeName} onChange={(e) => set('storeName', e.target.value)} />
        </div>
        <div>
          <label className={label}>WhatsApp (DDI + DDD + número) *</label>
          <input className={field} value={form.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} placeholder="558598296219" />
          <p className="mt-1 text-xs text-stone-400">É para este número que os pedidos do carrinho são enviados.</p>
        </div>
        <div>
          <label className={label}>E-mail</label>
          <input type="email" className={field} value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="contato@petchaves.com.br" />
        </div>
        <div>
          <label className={label}>Endereço</label>
          <input className={field} value={form.address} onChange={(e) => set('address', e.target.value)} placeholder="Rua, número, bairro, cidade — UF" />
        </div>
        <div>
          <label className={label}>Horário de funcionamento</label>
          <input className={field} value={form.hours} onChange={(e) => set('hours', e.target.value)} placeholder="Seg a Sáb, das 8h às 18h" />
        </div>
        <div>
          <label className={label}>Mensagem de anúncio (topo do site)</label>
          <input className={field} value={form.announcement} onChange={(e) => set('announcement', e.target.value)} />
        </div>
        <div>
          <label className={label}>Instagram (link)</label>
          <input className={field} value={form.instagram} onChange={(e) => set('instagram', e.target.value)} placeholder="https://instagram.com/..." />
        </div>
        <div>
          <label className={label}>Facebook (link)</label>
          <input className={field} value={form.facebook} onChange={(e) => set('facebook', e.target.value)} placeholder="https://facebook.com/..." />
        </div>
        <div className="lg:col-span-2">
          <label className={label}>Logotipo</label>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <img src={form.logo} alt="Logo atual" onError={imgHandler('logo-admin')} className="h-20 w-20 rounded-2xl object-cover" />
            <div className="flex flex-1 flex-col gap-2">
              <input className={field} value={form.logo.startsWith('data:') ? '' : form.logo} onChange={(e) => set('logo', e.target.value)} placeholder="URL da imagem ou envie um arquivo" />
              <label className="flex w-fit cursor-pointer items-center gap-2 rounded-xl bg-stone-100 px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-200">
                <Upload className="h-4 w-4" /> Enviar logotipo
                <input type="file" accept="image/*" className="hidden" onChange={(e) => onLogoFile(e.target.files?.[0])} />
              </label>
            </div>
          </div>
        </div>

        <div className="border-t border-stone-100 pt-4 lg:col-span-2">
          <h2 className="font-display flex items-center gap-2 text-base font-bold text-stone-900">
            <Building2 className="h-5 w-5 text-brand-600" /> Identificação da empresa
          </h2>
          <p className="mt-1 text-xs text-stone-400">
            Dados oficiais exibidos na área "Informações institucionais — Identificação da Empresa" no rodapé do site.
          </p>
        </div>
        <div>
          <label className={label}>Nome de exibição empresarial</label>
          <input className={field} value={form.tradeName} onChange={(e) => set('tradeName', e.target.value)} />
        </div>
        <div>
          <label className={label}>Razão social</label>
          <input className={field} value={form.legalName} onChange={(e) => set('legalName', e.target.value)} />
        </div>
        <div>
          <label className={label}>CNPJ</label>
          <input className={field} value={form.cnpj} onChange={(e) => set('cnpj', e.target.value)} />
        </div>
        <div>
          <label className={label}>Porte empresarial</label>
          <input className={field} value={form.companySize} onChange={(e) => set('companySize', e.target.value)} />
        </div>
        <div>
          <label className={label}>Natureza jurídica</label>
          <input className={field} value={form.legalNature} onChange={(e) => set('legalNature', e.target.value)} />
        </div>
        <div>
          <label className={label}>CNAE</label>
          <input className={field} value={form.cnae} onChange={(e) => set('cnae', e.target.value)} />
        </div>
        <div>
          <label className={label}>Data de abertura</label>
          <input className={field} value={form.openingDate} onChange={(e) => set('openingDate', e.target.value)} />
        </div>
        <div className="lg:col-span-2">
          <label className={label}>Endereço cadastral</label>
          <input className={field} value={form.registeredAddress} onChange={(e) => set('registeredAddress', e.target.value)} />
        </div>
        <div className="lg:col-span-2">
          <label className={label}>Atividade econômica</label>
          <input className={field} value={form.economicActivity} onChange={(e) => set('economicActivity', e.target.value)} />
        </div>

        {error && <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600 lg:col-span-2">{error}</p>}

        <div className="flex items-center gap-3 lg:col-span-2">
          <button type="submit" className="flex items-center gap-2 rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-700">
            <Store className="h-4 w-4" /> Salvar configurações
          </button>
          <p className="text-xs text-stone-400">As alterações aparecem imediatamente no site.</p>
        </div>
      </form>
    </div>
  )
}

/* ------------------------------- ROTAS ------------------------------- */

export function AdminRoutes() {
  return (
    <Routes>
      <Route path="login" element={<AdminLogin />} />
      <Route element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="produtos" element={<AdminProducts />} />
        <Route path="categorias" element={<AdminCategories />} />
        <Route path="ofertas" element={<AdminOffers />} />
        <Route path="configuracoes" element={<AdminSettings />} />
      </Route>
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  )
}
