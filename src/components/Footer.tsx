import { Link } from 'react-router-dom'
import { Building2, Clock, ExternalLink, Facebook, Instagram, Mail, MapPin, ShieldCheck } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Logo, WhatsAppIcon } from './ui'
import { formatPhone, waLink } from '../lib/utils'

export default function Footer() {
  const { categories, settings } = useApp()
  const mainCats = categories.filter((c) => !c.parentId).sort((a, b) => a.order - b.order)

  return (
    <footer className="mt-16 bg-brand-900 text-brand-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-3">
            <Logo className="h-12 w-12" />
            <div>
              <p className="font-display text-lg font-bold text-white">{settings.storeName}</p>
              <p className="text-xs uppercase tracking-widest text-accent-400">Casa de Rações</p>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-brand-200">
            Cuidado, qualidade e preço justo para o seu melhor amigo. Rações, petiscos, brinquedos e acessórios
            para cães, gatos, aves e outros pets.
          </p>
          <div className="mt-4 flex gap-2">
            {settings.instagram && (
              <a
                href={settings.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-white/10 p-2.5 transition hover:bg-white/20"
                aria-label="Instagram"
              >
                <Instagram className="h-5 w-5" />
              </a>
            )}
            {settings.facebook && (
              <a
                href={settings.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-white/10 p-2.5 transition hover:bg-white/20"
                aria-label="Facebook"
              >
                <Facebook className="h-5 w-5" />
              </a>
            )}
            <a
              href={waLink(settings.whatsapp, 'Olá, Pet Chaves! 🐾')}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-white/10 p-2.5 transition hover:bg-white/20"
              aria-label="WhatsApp"
            >
              <WhatsAppIcon className="h-5 w-5" />
            </a>
          </div>
        </div>

        <div>
          <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">Navegação</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link to="/" className="hover:text-accent-300">Página inicial</Link></li>
            <li><Link to="/catalogo" className="hover:text-accent-300">Catálogo completo</Link></li>
            <li><Link to="/catalogo?ofertas=1" className="hover:text-accent-300">Ofertas e promoções</Link></li>
            <li><Link to="/#sobre" className="hover:text-accent-300">Sobre a Pet Chaves</Link></li>
            <li><Link to="/#contato" className="hover:text-accent-300">Contato</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">Categorias</h3>
          <ul className="mt-4 space-y-2 text-sm">
            {mainCats.map((c) => (
              <li key={c.id}>
                <Link to={`/catalogo?cat=${c.id}`} className="hover:text-accent-300">{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">Contato</h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-start gap-2">
              <WhatsAppIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent-400" />
              <a href={waLink(settings.whatsapp, 'Olá, Pet Chaves! 🐾')} target="_blank" rel="noopener noreferrer" className="hover:text-accent-300">
                {formatPhone(settings.whatsapp)}
              </a>
            </li>
            {settings.email && (
              <li className="flex items-start gap-2">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent-400" />
                <span>{settings.email}</span>
              </li>
            )}
            {settings.address && (
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent-400" />
                <span>{settings.address}</span>
              </li>
            )}
            {settings.hours && (
              <li className="flex items-start gap-2">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-accent-400" />
                <span>{settings.hours}</span>
              </li>
            )}
          </ul>
        </div>
      </div>

      {/* Informações institucionais — Identificação da Empresa */}
      <div className="border-t border-white/10 bg-black/10">
        <div className="mx-auto max-w-7xl px-4 py-7">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-widest text-brand-300">
                Informações institucionais
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <Building2 className="h-4 w-4 shrink-0 text-accent-400" aria-hidden="true" />
                <h3 className="font-display text-xs font-bold uppercase tracking-wider text-white">
                  Identificação da Empresa
                </h3>
                {settings.tradeName && (
                  <>
                    <span className="text-brand-400" aria-hidden="true">•</span>
                    <span className="text-xs font-semibold text-brand-100">{settings.tradeName}</span>
                  </>
                )}
              </div>
            </div>

            <a
              href={`https://solucoes.receita.fazenda.gov.br/Servicos/cnpjreva/Cnpjreva_Solicitacao.asp${
                settings.cnpj.replace(/\D/g, '') ? `?cnpj=${settings.cnpj.replace(/\D/g, '')}` : ''
              }`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-brand-100 transition hover:border-accent-400/50 hover:bg-white/10 hover:text-white"
            >
              <ExternalLink className="h-3.5 w-3.5 text-accent-400" aria-hidden="true" />
              Consultar dados cadastrais da empresa
            </a>
          </div>

          <dl className="mt-4 grid gap-x-8 gap-y-2.5 text-xs leading-relaxed text-brand-200 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <dt className="text-[11px] font-medium text-brand-300">Razão social</dt>
              <dd className="font-medium text-brand-100">{settings.legalName}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-medium text-brand-300">CNPJ</dt>
              <dd className="font-medium text-brand-100">{settings.cnpj}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-medium text-brand-300">Data de abertura</dt>
              <dd className="text-brand-100">{settings.openingDate}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-medium text-brand-300">Porte empresarial</dt>
              <dd className="text-brand-100">{settings.companySize}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-medium text-brand-300">Natureza jurídica</dt>
              <dd className="text-brand-100">{settings.legalNature}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-medium text-brand-300">CNAE</dt>
              <dd className="text-brand-100">{settings.cnae}</dd>
            </div>
            <div className="sm:col-span-2 lg:col-span-1">
              <dt className="text-[11px] font-medium text-brand-300">Atividade econômica</dt>
              <dd className="text-brand-100">{settings.economicActivity}</dd>
            </div>
            <div className="sm:col-span-2 lg:col-span-4">
              <dt className="text-[11px] font-medium text-brand-300">Endereço cadastral</dt>
              <dd className="text-brand-100">{settings.registeredAddress}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-brand-200 sm:flex-row">
          <p>© {new Date().getFullYear()} {settings.storeName} — Casa de Rações. Todos os direitos reservados.</p>
          <p className="flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-accent-400" />
            Produtos e preços ilustrativos — confirme disponibilidade e valores pelo WhatsApp.
          </p>
        </div>
      </div>
    </footer>
  )
}
