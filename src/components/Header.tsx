import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { ChevronDown, Menu, Phone, Search, ShoppingCart, X } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Logo, WhatsAppIcon } from './ui'
import { formatPhone, waLink } from '../lib/utils'

export default function Header() {
  const { cartCount, setCartOpen, categories, settings } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [catOpen, setCatOpen] = useState(false)

  const mainCats = categories.filter((c) => !c.parentId).sort((a, b) => a.order - b.order)

  useEffect(() => {
    setMobileOpen(false)
    setCatOpen(false)
  }, [location.pathname, location.search])

  useEffect(() => {
    setQuery(searchParams.get('q') || '')
  }, [searchParams])

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (query.trim()) params.set('q', query.trim())
    navigate(`/catalogo${params.toString() ? `?${params}` : ''}`)
  }

  const navLink = ({ isActive }: { isActive: boolean }) =>
    `rounded-full px-4 py-2 text-sm font-medium transition-colors ${
      isActive ? 'bg-brand-700 text-white' : 'text-stone-700 hover:bg-brand-50 hover:text-brand-700'
    }`

  return (
    <header className="sticky top-0 z-40 shadow-sm">
      {/* Barra superior */}
      <div className="bg-brand-800 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-1.5 text-xs sm:text-sm">
          <p className="truncate">{settings.announcement || 'Bem-vindo à Pet Chaves!'}</p>
          <a
            href={waLink(settings.whatsapp, 'Olá, Pet Chaves! 🐾')}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden shrink-0 items-center gap-1.5 font-semibold hover:text-brand-200 sm:flex"
          >
            <WhatsAppIcon className="h-4 w-4" />
            {formatPhone(settings.whatsapp)}
          </a>
        </div>
      </div>

      {/* Linha principal */}
      <div className="bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:gap-6">
          <Link to="/" className="flex shrink-0 items-center gap-3">
            <Logo className="h-12 w-12 sm:h-14 sm:w-14" />
            <span className="leading-tight">
              <span className="font-display block text-xl font-bold text-brand-800 sm:text-2xl">
                Pet Chaves
              </span>
              <span className="block text-[11px] font-semibold uppercase tracking-widest text-accent-600">
                Casa de Rações
              </span>
            </span>
          </Link>

          {/* Busca (desktop) */}
          <form onSubmit={submitSearch} className="mx-auto hidden w-full max-w-xl flex-1 md:flex">
            <div className="relative w-full">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar ração, petisco, brinquedo, marca..."
                className="w-full rounded-full border border-stone-200 bg-stone-50 py-2.5 pl-11 pr-4 text-sm outline-none transition focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-100"
              />
            </div>
          </form>

          <div className="ml-auto flex items-center gap-1 md:ml-0">
            <a
              href={waLink(settings.whatsapp, 'Olá, Pet Chaves! 🐾 Preciso de ajuda com um produto.')}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-95 lg:flex"
            >
              <WhatsAppIcon className="h-4 w-4" />
              Pedir pelo WhatsApp
            </a>

            <button
              onClick={() => setCartOpen(true)}
              className="relative rounded-full p-2.5 text-stone-700 transition hover:bg-brand-50 hover:text-brand-700"
              aria-label="Abrir carrinho"
            >
              <ShoppingCart className="h-6 w-6" />
              {cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-500 px-1 text-[11px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="rounded-full p-2.5 text-stone-700 hover:bg-brand-50 md:hidden"
              aria-label="Abrir menu"
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Busca (mobile) */}
        <div className="px-4 pb-3 md:hidden">
          <form onSubmit={submitSearch} className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar produtos..."
              className="w-full rounded-full border border-stone-200 bg-stone-50 py-2.5 pl-11 pr-4 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
          </form>
        </div>

        {/* Navegação (desktop) */}
        <nav className="hidden border-t border-stone-100 md:block">
          <div className="mx-auto flex max-w-7xl items-center gap-1 px-4 py-2">
            <NavLink to="/" end className={navLink}>
              Início
            </NavLink>
            <NavLink to="/catalogo" className={navLink}>
              Catálogo
            </NavLink>

            <div className="relative" onMouseEnter={() => setCatOpen(true)} onMouseLeave={() => setCatOpen(false)}>
              <button className="flex items-center gap-1 rounded-full px-4 py-2 text-sm font-medium text-stone-700 transition hover:bg-brand-50 hover:text-brand-700">
                Categorias
                <ChevronDown className={`h-4 w-4 transition-transform ${catOpen ? 'rotate-180' : ''}`} />
              </button>
              {catOpen && (
                <div className="absolute left-0 top-full z-50 w-72 animate-fade-in rounded-2xl border border-stone-100 bg-white p-2 shadow-soft">
                  {mainCats.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/catalogo?cat=${cat.id}`}
                      className="block rounded-xl px-3 py-2 text-sm font-medium text-stone-700 hover:bg-brand-50 hover:text-brand-700"
                    >
                      {cat.name}
                    </Link>
                  ))}
                  <Link
                    to="/catalogo"
                    className="mt-1 block rounded-xl bg-brand-50 px-3 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-100"
                  >
                    Ver todos os produtos →
                  </Link>
                </div>
              )}
            </div>

            <NavLink to="/#sobre" className={navLink}>
              Sobre nós
            </NavLink>
            <NavLink to="/#contato" className={navLink}>
              Contato
            </NavLink>

            <span className="ml-auto hidden items-center gap-2 text-sm text-stone-500 lg:flex">
              <Phone className="h-4 w-4 text-brand-600" />
              Atendimento pelo WhatsApp: <strong className="text-stone-700">{formatPhone(settings.whatsapp)}</strong>
            </span>
          </div>
        </nav>
      </div>

      {/* Menu mobile */}
      {mobileOpen && (
        <nav className="animate-fade-in border-t border-stone-100 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            <Link to="/" className="rounded-xl px-3 py-2.5 font-medium text-stone-700 hover:bg-brand-50">
              Início
            </Link>
            <Link to="/catalogo" className="rounded-xl px-3 py-2.5 font-medium text-stone-700 hover:bg-brand-50">
              Catálogo completo
            </Link>
            <p className="px-3 pb-1 pt-3 text-xs font-bold uppercase tracking-wider text-stone-400">Categorias</p>
            {mainCats.map((cat) => (
              <Link
                key={cat.id}
                to={`/catalogo?cat=${cat.id}`}
                className="rounded-xl px-3 py-2.5 text-stone-700 hover:bg-brand-50"
              >
                {cat.name}
              </Link>
            ))}
            <Link to="/#sobre" className="rounded-xl px-3 py-2.5 font-medium text-stone-700 hover:bg-brand-50">
              Sobre nós
            </Link>
            <Link to="/#contato" className="rounded-xl px-3 py-2.5 font-medium text-stone-700 hover:bg-brand-50">
              Contato
            </Link>
            <a
              href={waLink(settings.whatsapp, 'Olá, Pet Chaves! 🐾')}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 py-3 font-semibold text-white"
            >
              <WhatsAppIcon className="h-5 w-5" />
              Pedir pelo WhatsApp
            </a>
          </div>
        </nav>
      )}
    </header>
  )
}
