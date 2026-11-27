import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ChevronDown, SearchX, SlidersHorizontal, X } from 'lucide-react'
import { useApp } from '../context/AppContext'
import ProductCard from '../components/ProductCard'
import { CategoryIcon } from '../components/HomeSections'
import { effectivePrice } from '../lib/utils'
import type { SortOption } from '../lib/types'

export default function CatalogPage() {
  const { products, categories } = useApp()
  const [params, setParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)

  const q = params.get('q') || ''
  const catParam = params.get('cat') || ''
  const brandParam = params.get('brand') || ''
  const ofertas = params.get('ofertas') === '1'
  const sort = (params.get('sort') as SortOption) || 'relevance'
  const min = params.get('min') || ''
  const max = params.get('max') || ''

  const update = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params)
    Object.entries(patch).forEach(([k, v]) => {
      if (v) next.set(k, v)
      else next.delete(k)
    })
    setParams(next, { replace: true })
  }

  const mainCats = categories.filter((c) => !c.parentId).sort((a, b) => a.order - b.order)
  const brands = useMemo(
    () => [...new Set(products.filter((p) => p.active).map((p) => p.brand))].sort(),
    [products],
  )

  const descendantIds = useMemo(() => {
    if (!catParam) return null
    const ids = new Set<string>([catParam])
    let grew = true
    while (grew) {
      grew = false
      categories.forEach((c) => {
        if (c.parentId && ids.has(c.parentId) && !ids.has(c.id)) {
          ids.add(c.id)
          grew = true
        }
      })
    }
    return ids
  }, [catParam, categories])

  const filtered = useMemo(() => {
    let list = products.filter((p) => p.active)

    if (ofertas) list = list.filter((p) => p.promoPrice && p.promoPrice < p.price)
    if (descendantIds) list = list.filter((p) => descendantIds.has(p.categoryId))
    if (brandParam) list = list.filter((p) => p.brand === brandParam)

    const query = q.trim().toLowerCase()
    if (query) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.brand.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query),
      )
    }

    if (min) list = list.filter((p) => effectivePrice(p) >= Number(min))
    if (max) list = list.filter((p) => effectivePrice(p) <= Number(max))

    switch (sort) {
      case 'price-asc':
        list = [...list].sort((a, b) => effectivePrice(a) - effectivePrice(b))
        break
      case 'price-desc':
        list = [...list].sort((a, b) => effectivePrice(b) - effectivePrice(a))
        break
      case 'name-asc':
        list = [...list].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
        break
      default:
        list = [...list].sort((a, b) => Number(b.featured) - Number(a.featured) || b.createdAt - a.createdAt)
    }
    return list
  }, [products, q, brandParam, ofertas, descendantIds, min, max, sort])

  const activeCat = categories.find((c) => c.id === catParam)
  const hasFilters = q || catParam || brandParam || ofertas || min || max

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [])

  const clearAll = () => setParams({}, { replace: true })

  const filtersPanel = (
    <div className="flex flex-col gap-6">
      <div>
        <h3 className="font-display text-sm font-bold uppercase tracking-wider text-stone-500">Categorias</h3>
        <ul className="mt-3 space-y-1">
          <li>
            <button
              onClick={() => update({ cat: '' })}
              className={`flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm transition ${
                !catParam ? 'bg-brand-600 font-semibold text-white' : 'text-stone-600 hover:bg-brand-50'
              }`}
            >
              <CategoryIcon name="PawPrint" className="h-4 w-4" /> Todas as categorias
            </button>
          </li>
          {mainCats.map((cat) => {
            const subs = categories.filter((c) => c.parentId === cat.id).sort((a, b) => a.order - b.order)
            const isActive = catParam === cat.id
            return (
              <li key={cat.id}>
                <button
                  onClick={() => update({ cat: isActive ? '' : cat.id })}
                  className={`flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm transition ${
                    isActive ? 'bg-brand-600 font-semibold text-white' : 'text-stone-600 hover:bg-brand-50'
                  }`}
                >
                  <CategoryIcon name={cat.icon} className="h-4 w-4" /> {cat.name}
                </button>
                {subs.length > 0 && (
                  <ul className="ml-6 mt-1 space-y-1 border-l border-stone-100 pl-3">
                    {subs.map((sub) => (
                      <li key={sub.id}>
                        <button
                          onClick={() => update({ cat: sub.id })}
                          className={`w-full rounded-lg px-2 py-1.5 text-left text-[13px] transition ${
                            catParam === sub.id
                              ? 'bg-brand-100 font-semibold text-brand-800'
                              : 'text-stone-500 hover:text-brand-700'
                          }`}
                        >
                          {sub.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            )
          })}
        </ul>
      </div>

      <div>
        <h3 className="font-display text-sm font-bold uppercase tracking-wider text-stone-500">Marcas</h3>
        <ul className="mt-3 space-y-1">
          {brands.map((b) => (
            <li key={b}>
              <button
                onClick={() => update({ brand: brandParam === b ? '' : b })}
                className={`flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm transition ${
                  brandParam === b ? 'bg-brand-600 font-semibold text-white' : 'text-stone-600 hover:bg-brand-50'
                }`}
              >
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded border text-[10px] ${
                    brandParam === b ? 'border-white bg-white/20' : 'border-stone-300'
                  }`}
                >
                  {brandParam === b ? '✓' : ''}
                </span>
                {b}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="font-display text-sm font-bold uppercase tracking-wider text-stone-500">Preço</h3>
        <div className="mt-3 flex items-center gap-2">
          <input
            type="number"
            min={0}
            placeholder="Mín."
            value={min}
            onChange={(e) => update({ min: e.target.value })}
            className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
          />
          <span className="text-stone-400">—</span>
          <input
            type="number"
            min={0}
            placeholder="Máx."
            value={max}
            onChange={(e) => update({ max: e.target.value })}
            className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
          />
        </div>
      </div>

      {ofertas && (
        <button
          onClick={() => update({ ofertas: '' })}
          className="flex items-center justify-between rounded-xl bg-red-50 px-3 py-2.5 text-sm font-semibold text-red-600"
        >
          Somente ofertas <X className="h-4 w-4" />
        </button>
      )}

      {hasFilters && (
        <button
          onClick={clearAll}
          className="rounded-full border border-stone-200 py-2.5 text-sm font-semibold text-stone-600 transition hover:border-red-300 hover:text-red-500"
        >
          Limpar todos os filtros
        </button>
      )}
    </div>
  )

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-stone-900">
            {activeCat ? activeCat.name : ofertas ? 'Ofertas e promoções' : 'Catálogo de produtos'}
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            {filtered.length} {filtered.length === 1 ? 'produto encontrado' : 'produtos encontrados'}
            {q && (
              <>
                {' '}para <strong className="text-stone-700">“{q}”</strong>
              </>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setFiltersOpen((v) => !v)}
            className="flex items-center gap-2 rounded-full border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" /> Filtros
            <ChevronDown className={`h-4 w-4 transition-transform ${filtersOpen ? 'rotate-180' : ''}`} />
          </button>
          <select
            value={sort}
            onChange={(e) => update({ sort: e.target.value })}
            className="rounded-full border border-stone-200 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 outline-none focus:border-brand-500"
          >
            <option value="relevance">Mais relevantes</option>
            <option value="price-asc">Menor preço</option>
            <option value="price-desc">Maior preço</option>
            <option value="name-asc">Ordem alfabética</option>
          </select>
        </div>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className={`${filtersOpen ? 'block' : 'hidden'} lg:block`}>
          <div className="rounded-3xl bg-white p-5 shadow-card lg:sticky lg:top-40">{filtersPanel}</div>
        </aside>

        <div>
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl bg-white px-6 py-20 text-center shadow-card">
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-50">
                <SearchX className="h-9 w-9 text-brand-400" />
              </span>
              <p className="font-display mt-4 text-lg font-semibold text-stone-800">Nenhum produto encontrado</p>
              <p className="mt-1 max-w-sm text-sm text-stone-500">
                Tente buscar por outro nome ou marca, ou limpe os filtros para ver todo o catálogo.
              </p>
              <button
                onClick={clearAll}
                className="mt-5 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
              >
                Limpar filtros
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
              {filtered.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
