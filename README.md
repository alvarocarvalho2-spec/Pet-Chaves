# Pet Chaves — Casa de Rações 🐾

Site completo de catálogo online para a **Pet Chaves**, com carrinho e finalização de pedidos pelo
**WhatsApp (85) 9829-6219**, além de painel administrativo para gerenciar produtos, categorias,
ofertas e configurações da loja — sem precisar mexer no código.

## Tecnologias

- **Vite + React + TypeScript**
- **Tailwind CSS** (identidade visual verde/laranja, inspirada na logo)
- **React Router** (loja pública + área `/admin`)
- **Supabase** (cliente incluído em `src/lib/supabase.ts` + guia completo em `SUPABASE_SETUP.md`)
- **lucide-react** (ícones)

## Como rodar

```bash
npm install
npm run dev      # http://localhost:5173
```

## Acesso ao painel administrativo

- URL: `/admin/login`
- E-mail: `admin@pet-chaves.com.br`
- Senha: `pet123`

## Funcionalidades

### Loja pública
- Página inicial com banner, categorias, produtos em destaque, ofertas, sobre e contato
- Catálogo com **busca por nome/marca**, filtros por **categoria, marca e faixa de preço** e ordenação
  (menor/maior preço, alfabética)
- Modal de detalhes do produto (descrição, imagem ampliada, quantidade)
- **Carrinho** com adicionar/remover, quantidades, subtotal e total
- Finalização pelo **WhatsApp** com mensagem automática (produtos, marcas, quantidades, preços e total)
- Botão flutuante de WhatsApp, layout 100% responsivo (mobile-first)

### Painel administrativo (`/admin`)
- Dashboard com resumo da loja
- **Produtos**: criar, editar, excluir, foto (URL ou upload), preço, promoção, categoria, destaque e status
- **Categorias**: criar/editar/excluir, categorias principais e subcategorias, ícones e ordem
- **Ofertas**: ativar/desativar promoções e definir preços promocionais
- **Configurações**: nome da loja, WhatsApp dos pedidos, e-mail, endereço, horários, redes sociais,
  anúncio do topo e logotipo

## Dados de demonstração

Os produtos cadastrados são **fictícios e ilustrativos** (preços e marcas de exemplo). O rodapé do site
informa isso ao cliente. Para cadastrar os produtos reais, use o painel administrativo.

## Banco de dados

Nesta versão, os dados ficam no navegador (localStorage) através de um adaptador que espelha as tabelas
do Supabase (`products`, `categories`, `store_settings`, `admin_users`). Para migrar para o Supabase em
produção, siga o passo a passo em **[SUPABASE_SETUP.md](./SUPABASE_SETUP.md)** — o SQL completo com
políticas de segurança (RLS) e o bucket de imagens já estão prontos.

## Publicando na Vercel (grátis)

1. Envie a pasta `pet-chaves` para um repositório no GitHub.
2. Acesse [vercel.com](https://vercel.com) → **Add New → Project** → importe o repositório.
3. A Vercel detecta o Vite automaticamente (build: `npm run build`, saída: `dist`).
4. Em **Environment Variables**, adicione `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` (os mesmos valores do `.env`) e clique em **Deploy**.
5. Pronto! O site fica no ar em `https://pet-chaves.vercel.app` (ou similar).

O arquivo `vercel.json` já inclui a configuração de rotas (SPA), então `/catalogo` e `/admin/login`
funcionam ao atualizar a página. O WhatsApp abre normalmente em qualquer navegador — a limitação de
abrir links externos só existe dentro da pré-visualização aqui do Arena.
