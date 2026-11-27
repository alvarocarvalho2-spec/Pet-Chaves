# Pet Chaves — Integração com o Supabase

O site já está **conectado ao Supabase** via `src/lib/supabase.ts`, `src/lib/db.ts` e `src/context/AppContext.tsx`,
com as chaves salvas em `.env`:

- `VITE_SUPABASE_URL=https://qvzntiiuubishtautjnj.supabase.co`
- `VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF2em50aWl1dWJpc2h0YXV0am5qIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU3NDAxNTYsImV4cCI6MjExMTMxNjE1Nn0.2jhvIPVo-0rXu1xVne6ZHIflCNk-7eiVEzF1WZKcsMQ`

Para concluir a ativação no banco de dados e no painel administrativo, basta executar os 2 passos rápidos abaixo
no painel do Supabase:

## Passo 1 — Criar as tabelas, políticas RLS, bucket de imagens e dados iniciais

1. Acesse o painel do seu projeto: https://supabase.com/dashboard/project/qvzntiiuubishtautjnj
2. Abra **SQL Editor → New query**.
3. Cole todo o conteúdo do arquivo **[`supabase/schema.sql`](./supabase/schema.sql)** e clique em **Run**.

Esse script cria automaticamente:
- `public.categories` (departamentos e subcategorias)
- `public.products` (produtos, ofertas e destaques)
- `public.store_settings` (dados da loja, WhatsApp e identificação empresarial oficial)
- Políticas **Row Level Security (RLS)** (leitura pública de categorias/configurações/produtos ativos; escrita restrita a administradores autenticados)
- Bucket público **`product-images`** no Supabase Storage + políticas de upload
- Carga inicial das categorias, produtos ilustrativos e configurações da Pet Chaves

## Passo 2 — Criar o usuário administrador no Supabase Auth

1. No painel do Supabase, vá em **Authentication → Users → Add user → Create new user**.
2. Informe o e-mail e a senha que você deseja usar para administrar a loja (marque **Auto Confirm User**).
3. Acesse `/admin/login` no site e entre com esse e-mail e senha — todas as alterações de produtos, categorias, ofertas, imagens e configurações serão gravadas diretamente no Supabase!

## Passo 3 — Variáveis de ambiente na Vercel

Ao publicar na Vercel (**Project Settings → Environment Variables**), adicione as duas variáveis:

```env
VITE_SUPABASE_URL=https://qvzntiiuubishtautjnj.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF2em50aWl1dWJpc2h0YXV0am5qIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU3NDAxNTYsImV4cCI6MjExMTMxNjE1Nn0.2jhvIPVo-0rXu1xVne6ZHIflCNk-7eiVEzF1WZKcsMQ
```
