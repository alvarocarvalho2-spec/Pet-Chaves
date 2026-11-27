export const formatBRL = (v: number): string =>
  v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export const uid = (): string =>
  Math.random().toString(36).slice(2, 10) + Date.now().toString(36)

export const waLink = (phone: string, message: string): string =>
  `https://wa.me/${phone}?text=${encodeURIComponent(message)}`

/** Abre o WhatsApp em nova aba (funciona em qualquer navegador/site publicado). */
export const openWhatsApp = (url: string): void => {
  window.open(url, '_blank', 'noopener')
}

/** Formata número de WhatsApp (somente dígitos) para exibição. */
export const formatPhone = (digits: string): string => {
  const d = digits.replace(/\D/g, '')
  if (d.length === 13) return `(${d.slice(2, 4)}) ${d.slice(4, 9)}-${d.slice(9)}` // 55 + DDD + 9 dígitos
  if (d.length === 12) return `(${d.slice(2, 4)}) ${d.slice(4, 8)}-${d.slice(8)}` // 55 + DDD + 8 dígitos
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` // DDD + 9 dígitos
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` // DDD + 8 dígitos
  return d
}

export const discountPct = (price: number, promo: number | null): number => {
  if (!promo || promo >= price || price <= 0) return 0
  return Math.round(((price - promo) / price) * 100)
}

export const effectivePrice = (p: { price: number; promoPrice: number | null }): number =>
  p.promoPrice && p.promoPrice > 0 && p.promoPrice < p.price ? p.promoPrice : p.price

export const fallbackImg = (seed: string): string =>
  `https://picsum.photos/seed/${encodeURIComponent(seed)}/800/600`

export const imgHandler = (seed: string) => (e: React.SyntheticEvent<HTMLImageElement>) => {
  const el = e.currentTarget
  if (!el.src.includes('picsum.photos')) el.src = fallbackImg(seed)
}
