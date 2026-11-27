import { ArrowLeft, Minus, Plus, ShoppingCart, Trash2, X } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { effectivePrice, formatBRL, imgHandler, openWhatsApp, waLink } from '../lib/utils'
import { WhatsAppIcon } from './ui'

export default function CartDrawer() {
  const { cart, cartOpen, setCartOpen, products, setQty, removeFromCart, cartTotal, clearCart, settings } = useApp()

  if (!cartOpen) return null

  const items = cart
    .map((i) => ({ ...i, product: products.find((p) => p.id === i.productId) }))
    .filter((i) => i.product)

  const checkout = () => {
    const lines = items.map((i, idx) => {
      const unit = effectivePrice(i.product!)
      return `${idx + 1}) ${i.product!.name} (${i.product!.brand})\n   Qtd: ${i.qty} x ${formatBRL(unit)} = ${formatBRL(unit * i.qty)}`
    })
    const msg = `Olá, Pet Chaves! 🐾\nGostaria de fazer um pedido:\n\n${lines.join('\n\n')}\n\n*Total estimado: ${formatBRL(cartTotal)}*\n\nAguardo o retorno. Obrigado(a)!`
    openWhatsApp(waLink(settings.whatsapp, msg))
  }

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/50 animate-fade-in" onClick={() => setCartOpen(false)} />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-soft animate-slide-in">
        <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
          <h2 className="font-display flex items-center gap-2 text-lg font-bold text-stone-900">
            <ShoppingCart className="h-5 w-5 text-brand-600" />
            Seu carrinho
          </h2>
          <button
            onClick={() => setCartOpen(false)}
            className="rounded-full p-2 text-stone-500 hover:bg-stone-100"
            aria-label="Fechar carrinho"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-50">
              <ShoppingCart className="h-9 w-9 text-brand-400" />
            </span>
            <p className="font-display text-lg font-semibold text-stone-800">Carrinho vazio</p>
            <p className="text-sm text-stone-500">Que tal explorar o catálogo e encontrar algo para o seu pet?</p>
            <button
              onClick={() => setCartOpen(false)}
              className="mt-2 flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
            >
              <ArrowLeft className="h-4 w-4" /> Continuar comprando
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <ul className="flex flex-col gap-4">
                {items.map((i) => {
                  const unit = effectivePrice(i.product!)
                  return (
                    <li key={i.productId} className="flex gap-3 rounded-2xl border border-stone-100 p-3">
                      <img
                        src={i.product!.image}
                        alt={i.product!.name}
                        onError={imgHandler(i.productId)}
                        className="h-20 w-20 shrink-0 rounded-xl object-cover"
                      />
                      <div className="flex min-w-0 flex-1 flex-col">
                        <p className="line-clamp-2 text-sm font-semibold text-stone-800">{i.product!.name}</p>
                        <p className="text-xs text-stone-400">{i.product!.brand}</p>
                        <div className="mt-auto flex items-center justify-between pt-2">
                          <div className="flex items-center rounded-full border border-stone-200">
                            <button
                              onClick={() => setQty(i.productId, i.qty - 1)}
                              className="p-1.5 text-stone-600 hover:text-brand-700"
                              aria-label="Diminuir"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-8 text-center text-sm font-bold">{i.qty}</span>
                            <button
                              onClick={() => setQty(i.productId, i.qty + 1)}
                              className="p-1.5 text-stone-600 hover:text-brand-700"
                              aria-label="Aumentar"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <p className="text-sm font-bold text-brand-700">{formatBRL(unit * i.qty)}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => removeFromCart(i.productId)}
                        className="self-start rounded-full p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-500"
                        aria-label="Remover item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </li>
                  )
                })}
              </ul>
              <button
                onClick={clearCart}
                className="mt-4 text-xs font-medium text-stone-400 underline hover:text-red-500"
              >
                Esvaziar carrinho
              </button>
            </div>

            <div className="border-t border-stone-100 px-5 py-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-stone-500">Subtotal</span>
                <span className="font-display text-xl font-bold text-brand-700">{formatBRL(cartTotal)}</span>
              </div>
              <p className="mt-1 text-xs text-stone-400">
                Valor estimado. Confirme disponibilidade e condições pelo WhatsApp.
              </p>
              <button
                onClick={checkout}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] py-3.5 font-semibold text-white transition hover:brightness-95"
              >
                <WhatsAppIcon className="h-5 w-5" />
                Finalizar pedido pelo WhatsApp
              </button>

              <button
                onClick={() => setCartOpen(false)}
                className="mt-2 w-full rounded-full py-2 text-sm font-medium text-stone-500 hover:text-brand-700"
              >
                Continuar comprando
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}
