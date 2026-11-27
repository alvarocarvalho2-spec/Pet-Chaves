import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BadgePercent,
  Bird,
  Bone,
  Cat,
  CircleDot,
  Cookie,
  Dog,
  Feather,
  Fish,
  GlassWater,
  Layers,
  Link2,
  MessageCircle,
  Package,
  PawPrint,
  Pill,
  Rabbit,
  Rat,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Tag,
  Wheat,
  type LucideIcon,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import ProductCard from './ProductCard'
import { Logo, PawDivider, WhatsAppIcon } from './ui'
import { formatPhone, imgHandler, waLink } from '../lib/utils'

export const ICONS: Record<string, LucideIcon> = {
  Dog, Cat, Bird, Rabbit, Fish, Bone, Cookie, CircleDot, Sparkles, Tag, Layers, Feather,
  Wheat, Pill, Rat, PawPrint, ShoppingBag, Link2, GlassWater, Package,
}

export function CategoryIcon({ name, className = 'h-6 w-6' }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? PawPrint
  return <Icon className={className} />
}

/* ------------------------------- HERO ------------------------------- */

export function Hero() {
  const { settings } = useApp()
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-800 via-brand-700 to-brand-600">
      <div className="absolute inset-0 opacity-20">
        <img
          src="https://images.unsplash.com/photo-1450778869180-41d0601e046b?auto=format&fit=crop&w=1600&q=80"
          alt=""
          onError={imgHandler('hero')}
          className="h-full w-full object-cover"
        />
      </div>
      <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 py-16 sm:py-24 lg:grid-cols-2">
        <div className="animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-accent-300">
            <PawPrint className="h-4 w-4" /> Casa de Rações
          </span>
          <h1 className="font-display mt-4 text-4xl font-extrabold leading-tight text-white sm:text-5xl">
            Tudo para o seu pet, <span className="text-accent-400">com carinho</span> e preço justo
          </h1>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-brand-100 sm:text-lg">
            Rações, petiscos, brinquedos e acessórios para cães, gatos, aves e outros pets. Monte seu pedido
            aqui e finalize pelo WhatsApp — rápido e sem complicação.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/catalogo"
              className="flex items-center gap-2 rounded-full bg-accent-500 px-6 py-3.5 font-semibold text-white shadow-soft transition hover:bg-accent-600"
            >
              Explorar produtos <ArrowRight className="h-5 w-5" />
            </Link>
            <a
              href={waLink(settings.whatsapp, 'Olá, Pet Chaves! 🐾 Gostaria de fazer um pedido.')}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-full bg-white px-6 py-3.5 font-semibold text-brand-800 transition hover:bg-brand-50"
            >
              <WhatsAppIcon className="h-5 w-5 text-[#25D366]" /> Pedir pelo WhatsApp
            </a>
          </div>

          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-brand-100">
            <span className="flex items-center gap-2"><MessageCircle className="h-5 w-5 text-accent-400" /> Atendimento rápido pelo WhatsApp</span>
            <span className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-accent-400" /> Produtos de qualidade</span>
            <span className="flex items-center gap-2"><Star className="h-5 w-5 text-accent-400" /> Atendimento de confiança</span>
          </div>
        </div>

        <div className="relative hidden lg:block">
          <div className="overflow-hidden rounded-[2rem] shadow-soft ring-8 ring-white/10">
            <img
              src="https://images.unsplash.com/photo-1450778869180-41d0601e046b?auto=format&fit=crop&w=1000&q=80"
              alt="Cão e gato juntos"
              onError={imgHandler('hero2')}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          <div className="absolute -bottom-5 -left-5 flex items-center gap-3 rounded-2xl bg-white p-4 shadow-soft">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-100">
              <WhatsAppIcon className="h-6 w-6 text-[#25D366]" />
            </span>
            <div>
              <p className="text-xs text-stone-500">Pedidos pelo WhatsApp</p>
              <p className="font-display font-bold text-stone-800">{formatPhone(settings.whatsapp)}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------------------- CATEGORIAS ---------------------------- */

export function CategoriesSection() {
  const { categories, products } = useApp()
  const main = categories.filter((c) => !c.parentId).sort((a, b) => a.order - b.order)

  const countFor = (catId: string) => {
    const childIds = categories.filter((c) => c.parentId === catId).map((c) => c.id)
    return products.filter((p) => p.active && (p.categoryId === catId || childIds.includes(p.categoryId))).length
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-14">
      <div className="text-center">
        <PawDivider />
        <h2 className="font-display mt-3 text-3xl font-bold text-stone-900">Compre por categoria</h2>
        <p className="mx-auto mt-2 max-w-xl text-stone-500">
          Do petisco favorito ao banho completo: encontre tudo o que o seu pet precisa em um só lugar.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {main.map((cat, i) => (
          <Link
            key={cat.id}
            to={`/catalogo?cat=${cat.id}`}
            className="group overflow-hidden rounded-3xl bg-white shadow-card transition hover:-translate-y-1 hover:shadow-soft animate-fade-up"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div className="relative aspect-square overflow-hidden">
              <img
                src={cat.image || 'https://picsum.photos/seed/' + cat.id + '/600/600'}
                alt={cat.name}
                loading="lazy"
                onError={imgHandler(cat.id)}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <span className="absolute bottom-3 left-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-brand-700">
                <CategoryIcon name={cat.icon} className="h-5 w-5" />
              </span>
            </div>
            <div className="p-4">
              <h3 className="font-display font-semibold text-stone-900">{cat.name}</h3>
              <p className="text-xs text-stone-400">{countFor(cat.id)} produtos</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

/* ----------------------------- DESTAQUES ----------------------------- */

export function FeaturedSection() {
  const { products } = useApp()
  const featured = products.filter((p) => p.active && p.featured).slice(0, 8)
  if (featured.length === 0) return null
  return (
    <section className="bg-white py-14">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <span className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-accent-600">
              <Star className="h-4 w-4 fill-accent-500 text-accent-500" /> Seleção da loja
            </span>
            <h2 className="font-display mt-1 text-3xl font-bold text-stone-900">Produtos em destaque</h2>
          </div>
          <Link to="/catalogo" className="hidden shrink-0 items-center gap-1 font-semibold text-brand-700 hover:text-brand-800 sm:flex">
            Ver catálogo <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {featured.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
        <Link to="/catalogo" className="mt-8 flex items-center justify-center gap-2 font-semibold text-brand-700 sm:hidden">
          Ver catálogo completo <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  )
}

/* ------------------------------ OFERTAS ------------------------------ */

export function OffersSection() {
  const { products } = useApp()
  const offers = products.filter((p) => p.active && p.promoPrice && p.promoPrice < p.price).slice(0, 8)
  if (offers.length === 0) return null
  return (
    <section className="mx-auto max-w-7xl px-4 py-14">
      <div className="flex items-end justify-between gap-4">
        <div>
          <span className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-red-500">
            <BadgePercent className="h-5 w-5" /> Preços especiais
          </span>
          <h2 className="font-display mt-1 text-3xl font-bold text-stone-900">Ofertas e promoções</h2>
        </div>
        <Link to="/catalogo?ofertas=1" className="hidden shrink-0 items-center gap-1 font-semibold text-brand-700 hover:text-brand-800 sm:flex">
          Todas as ofertas <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
        {offers.map((p, i) => (
          <ProductCard key={p.id} product={p} index={i} />
        ))}
      </div>
    </section>
  )
}

/* ------------------------------- SOBRE ------------------------------- */

export function AboutSection() {
  const { settings } = useApp()
  return (
    <section id="sobre" className="bg-gradient-to-b from-brand-50 to-white py-14">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 lg:grid-cols-2">
        <div className="flex justify-center">
          <img
            src={settings.logo || '/logo.jpg'}
            alt={`Logo ${settings.storeName}`}
            className="w-64 max-w-full rounded-[2rem] bg-white object-cover shadow-soft sm:w-80"
            onError={imgHandler('logo')}
          />
        </div>
        <div>
          <PawDivider />
          <h2 className="font-display mt-3 text-3xl font-bold text-stone-900">Conheça a Pet Chaves</h2>
          <p className="mt-4 leading-relaxed text-stone-600">
            A <strong>{settings.storeName}</strong> nasceu para cuidar do seu melhor amigo com produtos de
            qualidade, preço justo e atendimento próximo. Trabalhamos com rações, petiscos, brinquedos, higiene
            e acessórios para cães, gatos, aves, peixes, roedores e outros pets.
          </p>
          <p className="mt-3 leading-relaxed text-stone-600">
            Aqui você monta seu pedido pelo catálogo online e finaliza pelo WhatsApp — sem cadastro, sem
            pagamento online e com a atenção que você e seu pet merecem.
          </p>
          <div className="mt-6 grid grid-cols-3 gap-4 text-center">
            {[
              { v: '500+', l: 'Produtos no catálogo' },
              { v: '100%', l: 'Atendimento humano' },
              { v: '7 dias', l: 'Por semana com você' },
            ].map((s) => (
              <div key={s.l} className="rounded-2xl bg-white p-4 shadow-card">
                <p className="font-display text-2xl font-bold text-brand-700">{s.v}</p>
                <p className="mt-1 text-xs text-stone-500">{s.l}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------ CONTATO ------------------------------ */

export function ContactSection() {
  const { settings } = useApp()
  const cards: { icon: React.ReactNode; title: string; value: string; href: string | undefined; color: string }[] = [
    {
      icon: <WhatsAppIcon className="h-6 w-6" />,
      title: 'WhatsApp',
      value: formatPhone(settings.whatsapp),
      href: waLink(settings.whatsapp, 'Olá, Pet Chaves! 🐾'),
      color: 'bg-[#25D366]',
    },
  ]
  if (settings.email)
    cards.push({
      icon: <span className="font-display text-lg font-bold">@</span>,
      title: 'E-mail',
      value: settings.email,
      href: `mailto:${settings.email}`,
      color: 'bg-brand-600',
    })
  if (settings.address)
    cards.push({
      icon: <MapPinIcon />,
      title: 'Endereço',
      value: settings.address,
      href: undefined,
      color: 'bg-accent-500',
    })
  if (settings.hours)
    cards.push({
      icon: <ClockIcon />,
      title: 'Horário de funcionamento',
      value: settings.hours,
      href: undefined,
      color: 'bg-brand-700',
    })

  return (
    <section id="contato" className="mx-auto max-w-7xl px-4 py-14">
      <div className="text-center">
        <PawDivider />
        <h2 className="font-display mt-3 text-3xl font-bold text-stone-900">Fale com a gente</h2>
        <p className="mx-auto mt-2 max-w-xl text-stone-500">
          Tire dúvidas, consulte disponibilidade e feche seu pedido pelo WhatsApp.
        </p>
      </div>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => {
          const inner = (
            <>
              <span className={`flex h-12 w-12 items-center justify-center rounded-full text-white ${c.color}`}>
                {c.icon}
              </span>
              <p className="mt-3 text-xs font-bold uppercase tracking-wider text-stone-400">{c.title}</p>
              <p className="mt-1 break-words text-sm font-semibold text-stone-800">{c.value}</p>
            </>
          )
          return c.href ? (
            <a
              key={c.title}
              href={c.href}
              target={c.href.startsWith('http') ? '_blank' : undefined}
              rel="noopener noreferrer"
              className="flex flex-col items-center rounded-3xl bg-white p-6 text-center shadow-card transition hover:-translate-y-1 hover:shadow-soft"
            >
              {inner}
            </a>
          ) : (
            <div key={c.title} className="flex flex-col items-center rounded-3xl bg-white p-6 text-center shadow-card">
              {inner}
            </div>
          )
        })}
      </div>
    </section>
  )
}

function MapPinIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-6 w-6">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  )
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-6 w-6">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </svg>
  )
}
