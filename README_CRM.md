# AI FOCUS COMPANY CRM

Sistema de CRM completo desenvolvido com Next.js 16, TypeScript, Material-UI e Supabase.

## 🚀 Tecnologias

- **Next.js 16** - Framework React com App Router e Turbopack
- **TypeScript 5.9** - Tipagem estática
- **Material-UI 7** - Componentes de interface
- **Supabase** - Backend (PostgreSQL + Auth + Realtime + Storage)
- **React 19** - Biblioteca de componentes
- **Emotion** - CSS-in-JS

## 📋 Funcionalidades Implementadas

### ✅ Autenticação
- Login com Google OAuth
- Supabase Auth integrado
- Proteção de rotas com AuthGuard
- Multi-tenant com organizações

### ✅ CRM - Gestão de Empresas
- Listagem de empresas com filtros
- Criação, edição e exclusão de empresas
- Status: Lead, Prospect, Cliente, Inativo
- Campos personalizados (CNPJ/CPF, email, telefone, setor, etc.)

### ✅ Dashboard Principal
- Página inicial personalizada em português BR
- Estatísticas de empresas, leads, prospects e clientes
- Atalhos rápidos para módulos principais
- Design responsivo

### ✅ Banco de Dados
- 20 tabelas criadas no Supabase
- Row Level Security (RLS) configurado
- Políticas de acesso multi-tenant
- Triggers e funções automáticas

## 🗂️ Estrutura do Projeto

```
src/
├── app/
│   ├── (home)/           # Página inicial (redireciona para dashboard)
│   ├── auth/             # Páginas de autenticação
│   └── dashboard/        # Páginas do dashboard
│       ├── crm/          # Módulo CRM
│       ├── calendar/     # Calendário
│       ├── chat/         # Chat
│       ├── kanban/       # Kanban
│       └── mail/         # E-mail
├── sections/
│   ├── crm/              # Componentes do CRM
│   ├── overview/         # Dashboard principal
│   ├── calendar/         # Componentes de calendário
│   ├── chat/             # Componentes de chat
│   └── kanban/           # Componentes de kanban
├── services/
│   └── crm/              # APIs do CRM
│       ├── companies.ts  # CRUD de empresas
│       └── contacts.ts   # CRUD de contatos
├── lib/
│   └── supabase/         # Cliente Supabase e hooks
├── types/
│   ├── supabase.ts       # Tipos do banco de dados
│   └── crm.ts            # Tipos do CRM
└── auth/
    └── context/          # Contexto de autenticação

supabase/
└── migrations/           # Migrações do banco de dados
```

## 🔧 Configuração

### Variáveis de Ambiente

Arquivo `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://hptcvqahamiurmawbmup.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_chave_aqui
SUPABASE_SERVICE_ROLE_KEY=sua_service_key_aqui
```

### Banco de Dados Supabase

O banco de dados está configurado com:
- Organização: AI Focus Company
- Usuário principal: aifocusdev@gmail.com (Owner)
- Projeto ID: hptcvqahamiurmawbmup

## 📦 Módulos

### CRM
- **Empresas**: Gestão completa de empresas
- **Contatos**: Gestão de contatos vinculados às empresas
- **Status**: Lead → Prospect → Cliente
- **Tags**: Sistema de tags para categorização

### Financeiro
- Transações (Receitas e Despesas)
- Contas bancárias com saldo
- Categorias com cores e ícones
- Relatórios (DRE, gráficos)
- Filtros avançados por período, tipo, categoria
- Dashboard financeiro

### Kanban
- Múltiplos pipelines personalizados (Vendas, Suporte, Recrutamento)
- Cards vinculados a empresas e contatos
- Estágios customizáveis
- Valores e prioridades
- Tags e atribuição de responsáveis
- Preparado para drag and drop
- Realtime subscriptions

### Chat
- Listagem de conversas em tempo real
- Mensagens com timestamps e leitura
- Multicanal (WhatsApp, Telegram, Chat, Email, Phone)
- Status e prioridades
- Atribuição de responsáveis
- Vinculação com empresas e contatos
- **WAHA Integration** (WhatsApp HTTP API):
  - Gerenciamento de instâncias WhatsApp
  - Envio de mensagens de texto e mídia
  - QR Code para autenticação
  - Webhook para mensagens em tempo real
  - Sincronização automática com banco de dados
  - Formatação de números telefônicos

## 🚀 Como Executar

1. Instalar dependências:
```bash
npm install
```

2. Configurar variáveis de ambiente:
- Copiar `.env.example` para `.env.local`
- Preencher as credenciais do Supabase

3. Rodar migrações do Supabase:
```bash
npx supabase db push
```

4. Iniciar o servidor de desenvolvimento:
```bash
npm run dev
```

5. Acessar: http://localhost:8082

## 📝 Rotas Principais

- `/` - Redireciona para o dashboard
- `/auth/supabase/sign-in` - Login
- `/dashboard` - Dashboard principal
- `/dashboard/crm/companies` - Lista de empresas
- `/dashboard/crm/contacts` - Lista de contatos
- `/dashboard/kanban` - Kanban
- `/dashboard/calendar` - Calendário
- `/dashboard/chat` - Chat
- `/dashboard/mail` - E-mail

## 🔐 Segurança

- Row Level Security (RLS) habilitado em todas as tabelas
- Políticas multi-tenant por organização
- Autenticação via Supabase Auth
- Google OAuth configurado
- Tokens JWT gerenciados automaticamente

## 📊 Estrutura do Banco de Dados

### Tabelas Principais
1. **organizations** - Organizações (multi-tenant)
2. **organization_members** - Membros das organizações
3. **crm_companies** - Empresas
4. **crm_contacts** - Contatos
5. **financial_transactions** - Transações financeiras
6. **financial_accounts** - Contas bancárias
7. **financial_categories** - Categorias financeiras
8. **kanban_pipelines** - Pipelines do Kanban
9. **kanban_stages** - Estágios dos pipelines
10. **kanban_cards** - Cards do Kanban

E mais 10 tabelas para: chat, tasks, calendar, proposals, contracts, billing, invoices, etc.

## 🎨 Tema e Design

- Material-UI 7 com tema personalizado
- Design system consistente
- Componentes reutilizáveis
- Layout responsivo
- Modo claro/escuro (em breve)

## 🔄 Próximos Passos

1. ✅ Autenticação e Multi-tenant
2. ✅ CRM - Empresas
3. ✅ Dashboard Principal
4. ✅ CRM - Contatos (completo)
5. ✅ CRM - Formulários de criação/edição
6. ✅ Módulo Financeiro
7. ✅ Módulo Kanban
8. ✅ Módulo Chat + WAHA (preparação)
9. 🔲 Calendário + Google Calendar
10. 🔲 Propostas e Contratos
11. 🔲 Faturamento + Asaas
12. 🔲 Notas Fiscais
13. 🔲 AI Agent com Agno Framework

## 👥 Equipe

- **Desenvolvedor**: Claude AI
- **Cliente**: AI Focus Company
- **Usuário Principal**: aifocusdev@gmail.com

## 📞 Suporte

Para suporte ou dúvidas, entre em contato com a equipe de desenvolvimento.

---

**Versão**: 1.0.0
**Data**: Janeiro 2026
**Status**: Em desenvolvimento ativo
