# SNOOPYCHAT 

Plataforma estilo fórum/blog social com tema Snoopy. Apenas o admin cria posts; visitantes podem visualizar, curtir, comentar e reagir.

## Stack

- **Next.js 15** (App Router)
- **TypeScript** (strict)
- **Tailwind CSS** + **Framer Motion**
- **Zustand** (estado client)
- **Prisma ORM** + **PostgreSQL**
- **NextAuth v5** (Auth.js)
- **Cloudinary** (upload de imagens)
- **Tiptap** (editor estilo Medium)

## Pré-requisitos

- Node.js 18+
- PostgreSQL (local ou [Neon](https://neon.tech) / [Supabase](https://supabase.com))
- Conta [Cloudinary](https://cloudinary.com) (gratuita)

## Instalação local

```bash
# 1. Instalar dependências
npm install

# 2. Configurar variáveis de ambiente
cp .env.example .env
# Edite .env com suas credenciais

# 3. Criar banco e rodar migrations
npm run db:push

# 4. Popular dados iniciais (admin + posts de exemplo)
npm run db:seed

# 5. Iniciar servidor de desenvolvimento
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000)

### Credenciais padrão (seed)

| Campo | Valor |
|-------|-------|
| Email | `admin@snoopychat.com` |
| Senha | `SnoopyAdmin2026!` |

## Variáveis de ambiente

| Variável | Descrição |
|----------|-----------|
| `DATABASE_URL` | Connection string PostgreSQL |
| `AUTH_SECRET` | Segredo NextAuth (`openssl rand -base64 32`) |
| `AUTH_URL` | URL base (`http://localhost:3000` ou domínio produção) |
| `ADMIN_EMAIL` | Email do admin (seed) |
| `ADMIN_PASSWORD` | Senha do admin (seed) |
| `CLOUDINARY_CLOUD_NAME` | Cloud name Cloudinary |
| `CLOUDINARY_API_KEY` | API Key Cloudinary |
| `CLOUDINARY_API_SECRET` | API Secret Cloudinary |
| `GOOGLE_CLIENT_ID` | (Opcional) OAuth Google |
| `GOOGLE_CLIENT_SECRET` | (Opcional) OAuth Google |

## Scripts

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm run start` | Servidor de produção |
| `npm run db:push` | Sincronizar schema Prisma |
| `npm run db:migrate` | Criar migration |
| `npm run db:seed` | Popular banco |
| `npm run db:studio` | Prisma Studio |

## Estrutura do projeto

```
src/
├── app/              # Páginas e API routes (App Router)
│   ├── admin/        # Painel administrativo
│   ├── feed/         # Feed de posts
│   ├── post/[slug]/  # Página individual
│   └── api/          # REST API
├── components/       # Componentes React
├── hooks/            # Custom hooks
├── lib/              # Utilitários, auth, prisma
├── services/         # Lógica de negócio
├── store/            # Zustand stores
└── types/            # TypeScript types
prisma/
├── schema.prisma     # Schema do banco
└── seed.ts           # Seed de dados
```

## Páginas

| Rota | Descrição |
|------|-----------|
| `/` | Home com banner, perfil e contadores |
| `/feed` | Feed completo de posts |
| `/post/[slug]` | Post individual com comentários e reações |
| `/login` | Login admin |
| `/admin/dashboard` | Métricas e atividade |
| `/admin/posts` | Gerenciar posts |
| `/admin/posts/new` | Criar post |
| `/admin/posts/[id]/edit` | Editar post |
| `/admin/profile` | Perfil do autor |

## Deploy na Vercel

### 1. Repositório GitHub

```bash
git init
git add .
git commit -m "feat: SNOOPYCHAT - blog social completo"
git remote add origin https://github.com/SEU_USUARIO/snoopychat.git
git push -u origin main
```

### 2. Vercel

1. Acesse [vercel.com](https://vercel.com) → **New Project**
2. Importe o repositório GitHub
3. Configure as **Environment Variables** (mesmas do `.env`)
4. Deploy

### 3. Banco de dados em produção

Use [Neon](https://neon.tech) ou [Supabase](https://supabase.com):

```bash
DATABASE_URL="postgresql://..." npx prisma db push
DATABASE_URL="postgresql://..." npm run db:seed
```

### 4. Cloudinary

1. Crie conta em [cloudinary.com](https://cloudinary.com)
2. Copie Cloud Name, API Key e API Secret para as env vars da Vercel

## Funcionalidades

- Autenticação real (NextAuth + Prisma)
- CRUD completo de posts (admin)
- Editor rich text (Tiptap) com preview
- Upload múltiplo de imagens (Cloudinary)
- Rascunhos e publicação
- Comentários hierárquicos com polling (5s)
- Likes e reações (❤️ 👍 😂 😮 🔥)
- Dashboard com métricas reais
- Perfil do autor editável
- Design responsivo tema Snoopy
