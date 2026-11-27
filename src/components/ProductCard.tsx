import { ShoppingCart, Star } from 'lucide-react'
import { useApp } from '../context/AppContext'
import type { Product } from '../lib/types'
import { discountPct, effectivePrice, formatBRL, imgHandler } from '../lib/utils'

export default function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { addToCart, openProduct, categoryName } = useApp()
  const price = effectivePrice(product)
  const pct = discountPct(product.price, product.promoPrice)

  return (
    <article
      onClick={() => openProduct(product)}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-stone-100 bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-soft animate-fade-up"
      style={{ animationDelay: `${Math.min(index, 8) * 50}ms` }}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-stone-100">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          onError={imgHandler(product.id)}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {pct > 0 && (
            <span className="rounded-full bg-red-500 px-2.5 py-1 text-xs font-bold text-white shadow">
              -{pct}%
            </span>
          )}
          {product.featured && (
            <span className="flex items-center gap-1 rounded-full bg-accent-500 px-2.5 py-1 text-xs font-bold text-white shadow">
              <Star className="h-3 w-3 fill-white" /> Destaque
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] font-bold uppercase tracking-wider text-brand-600">{product.brand}</p>
        <h3 className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-snug text-stone-800">
          {product.name}
        </h3>
        <p className="mt-1 text-xs text-stone-400">{categoryName(product.categoryId)}</p>

        <div className="mt-auto pt-3">
          {pct > 0 && (
            <p className="text-xs text-stone-400 line-through">{formatBRL(product.price)}</p>
          )}
          <p className={`font-display text-lg font-bold ${pct > 0 ? 'text-red-500' : 'text-brand-700'}`}>
            {formatBRL(price)}
          </p>

          <button
            onClick={(e) => {
              e.stopPropagation()
              addToCart(product.id)
            }}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-brand-600 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 active:scale-95"
          >
            <ShoppingCart className="h-4 w-4" />
            Adicionar ao carrinho
          </button>
        </div>
      </div>
    </article>
  )
}
