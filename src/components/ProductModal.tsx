import { useEffect, useState } from 'react'
import { Minus, Plus, ShoppingCart, X } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { discountPct, effectivePrice, formatBRL, imgHandler, openWhatsApp, waLink } from '../lib/utils'
import { WhatsAppIcon } from './ui'

export default function ProductModal() {
  const { selectedProduct, closeProduct, addToCart, setCartOpen, categoryName, settings } = useApp()
  const [qty, setQty] = useState(1)

  useEffect(() => {
    setQty(1)
  }, [selectedProduct])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeProduct()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [closeProduct])

  if (!selectedProduct) return null

  const p = selectedProduct
  const price = effectivePrice(p)
  const pct = discountPct(p.price, p.promoPrice)

  const buyNow = () => {
    const msg = `Olá, Pet Chaves! 🐾\nGostaria de comprar:\n\n• ${p.name} (${p.brand})\n  Qtd: ${qty} x ${formatBRL(price)} = ${formatBRL(price * qty)}\n\nPode me passar mais informações sobre este produto?`
    openWhatsApp(waLink(settings.whatsapp, msg))
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 animate-fade-in sm:items-center sm:p-4"
      onClick={closeProduct}
    >
      <div
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl bg-white shadow-soft animate-fade-up sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="grid sm:grid-cols-2">
          <div className="relative aspect-[4/3] bg-stone-100 sm:aspect-auto sm:min-h-[420px]">
            <img
              src={p.image}
              alt={p.name}
              onError={imgHandler(p.id)}
              className="absolute inset-0 h-full w-full object-cover"
            />
            {pct > 0 && (
              <span className="absolute left-4 top-4 rounded-full bg-red-500 px-3 py-1 text-sm font-bold text-white shadow">
                -{pct}% hoje
              </span>
            )}
          </div>

          <div className="relative flex flex-col p-6">
            <button
              onClick={closeProduct}
              className="absolute right-4 top-4 rounded-full bg-stone-100 p-2 text-stone-500 transition hover:bg-stone-200"
              aria-label="Fechar"
            >
              <X className="h-5 w-5" />
            </button>

            <p className="text-xs font-bold uppercase tracking-wider text-brand-600">{p.brand}</p>
            <h2 className="font-display mt-1 pr-8 text-xl font-bold leading-snug text-stone-900">{p.name}</h2>
            <p className="mt-1 text-sm text-stone-400">{categoryName(p.categoryId)}</p>

            <p className="mt-4 text-sm leading-relaxed text-stone-600">{p.description}</p>

            <div className="mt-5">
              {pct > 0 && <p className="text-sm text-stone-400 line-through">{formatBRL(p.price)}</p>}
              <p className={`font-display text-3xl font-bold ${pct > 0 ? 'text-red-500' : 'text-brand-700'}`}>
                {formatBRL(price)}
              </p>
              <p className="mt-1 text-xs text-stone-400">
                Valor estimado — confirme disponibilidade e preço final pelo WhatsApp.
              </p>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <div className="flex items-center rounded-full border border-stone-200">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-2.5 text-stone-600 hover:text-brand-700"
                  aria-label="Diminuir quantidade"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center font-bold">{qty}</span>
                <button
                  onClick={() => setQty((q) => q + 1)}
                  className="p-2.5 text-stone-600 hover:text-brand-700"
                  aria-label="Aumentar quantidade"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <button
                onClick={() => {
                  addToCart(p.id, qty)
                  closeProduct()
                  setCartOpen(true)
                }}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-brand-600 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 active:scale-95"
              >
                <ShoppingCart className="h-4 w-4" />
                Adicionar
              </button>
            </div>

            <button
              onClick={buyNow}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] py-3 text-sm font-semibold text-white transition hover:brightness-95"
            >
              <WhatsAppIcon className="h-5 w-5" />
              Comprar agora pelo WhatsApp
            </button>

          </div>
        </div>
      </div>
    </div>
  )
}
