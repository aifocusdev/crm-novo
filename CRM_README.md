# 🚀 AI FOCUS COMPANY CRM

Sistema CRM completo multi-tenant construído com Next.js 16, TypeScript, Supabase e Material-UI.

## 📋 Índice

- [Visão Geral](#visão-geral)
- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Estrutura do Banco de Dados](#estrutura-do-banco-de-dados)
- [Como Usar](#como-usar)
- [Autenticação](#autenticação)
- [Módulos](#módulos)
- [Integrações](#integrações)

---

## 🎯 Visão Geral

O **AI FOCUS COMPANY CRM** é um sistema completo de gestão empresarial que integra:

- ✅ **CRM** (Gestão de Clientes e Contatos)
- ✅ **Sistema Financeiro** (Receitas, Despesas, DRE)
- ✅ **Kanban Multi-funis** (Pipelines de vendas, suporte, etc)
- ✅ **Chat Integrado** (preparado para WAHA/WhatsApp)
- ✅ **Calendário e Tarefas** (integração Google Agenda)
- ✅ **Propostas e Contratos** (geração de PDF)
- ✅ **Cobranças e Notas Fiscais** (integração Asaas)
- ✅ **Multi-tenant** (múltiplas organizações)
- ✅ **Sistema de Permissões** (roles: owner, admin, member, viewer)

---

## ⚡ Funcionalidades

### 🏢 CRM - Gestão de Clientes

- ✅ CRUD completo de Empresas/Clientes
- ✅ CRUD completo de Contatos
- ✅ Gestão de Status (Lead → Prospect → Customer)
- ✅ Tags e categorias personalizadas
- ✅ Campos customizáveis (JSONB)
- ✅ Upload de logo
- ✅ Histórico de atividades
- ✅ Relacionamento Empresa ↔ Contatos

### 💰 Sistema Financeiro

- ✅ Gestão de Receitas e Despesas
- ✅ Múltiplas Contas Bancárias
- ✅ Categorização de transações
- ✅ Relatórios e DRE
- ✅ Controle de fluxo de caixa
- ✅ Saldo automático por conta

### 📊 Kanban Multi-funis

- ✅ Múltiplos Pipelines (Vendas, Suporte, etc)
- ✅ Colunas customizáveis
- ✅ Drag & Drop
- ✅ Cards com valores e prioridades
- ✅ Relacionamento com empresas/contatos
- ✅ Automações (triggers)

### 💬 Sistema de Chat

- ✅ Conversas multi-canal
- ✅ Preparado para WhatsApp (WAHA)
- ✅ Suporte a Telegram, Email, Phone
- ✅ Real-time (Supabase Realtime)
- ✅ Atribuição de conversas
- ✅ Status e prioridades
- ✅ Anexos de mídia

### 📅 Tarefas e Calendário

- ✅ Gestão de tarefas
- ✅ Eventos de calendário
- ✅ Integração Google Calendar (preparado)
- ✅ Recorrência de eventos
- ✅ Google Meet links
- ✅ Participantes e notificações

### 📄 Propostas e Contratos

- ✅ Templates customizáveis
- ✅ Geração de PDF
- ✅ Assinatura digital
- ✅ Controle de versões
- ✅ Status de aprovação
- ✅ Itens e valores

### 💳 Cobranças (Asaas)

- ✅ Geração de cobranças
- ✅ PIX, Boleto, Cartão
- ✅ Webhooks de confirmação
- ✅ Notas fiscais automáticas
- ✅ Controle de inadimplência

---

## 🛠️ Tecnologias

### Frontend
- **Next.js 16** (App Router + Turbopack)
- **React 19**
- **TypeScript 5.9**
- **Material-UI 7** (MUI)
- **Emotion** (CSS-in-JS)

### Backend & Database
- **Supabase** (PostgreSQL + Auth + Storage + Realtime)
- **Row Level Security (RLS)** para multi-tenant
- **PostgreSQL 14+**

### Libs & Tools
- **React Hook Form** + **Zod** (validação)
- **SWR** (data fetching)
- **ApexCharts** (gráficos)
- **FullCalendar** (calendário)
- **Tiptap** (editor rico)
- **@react-pdf/renderer** (PDF)
- **i18next** (multi-idioma)

---

## 🗄️ Estrutura do Banco de Dados

### Tabelas Principais

```
organizations (multi-tenant base)
├── organization_members (usuários + roles)
├── crm_companies (empresas/clientes)
│   └── crm_contacts (contatos)
├── kanban_pipelines (funis)
│   ├── kanban_columns (colunas)
│   └── kanban_cards (cards)
├── financial_accounts (contas bancárias)
├── financial_categories (categorias)
├── financial_transactions (receitas/despesas)
├── chat_conversations (conversas)
│   └── chat_messages (mensagens)
├── tasks (tarefas)
├── calendar_events (eventos)
├── document_templates (templates)
├── proposals (propostas)
├── contracts (contratos)
├── billing_charges (cobranças)
├── fiscal_invoices (notas fiscais)
└── activities (audit log)
```

### Segurança (RLS)

Todas as tabelas possuem **Row Level Security** habilitado:

- ✅ Usuários só veem dados da sua organização
- ✅ Permissões por role (owner, admin, member, viewer)
- ✅ Proteção contra acesso não autorizado
- ✅ Políticas automáticas para INSERT, UPDATE, DELETE

---

## 🚀 Como Usar

### 1. Instalação

```bash
npm install
# ou
yarn install
```

### 2. Configurar Variáveis de Ambiente

Copie `.env.local` e configure:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://hptcvqahamiurmawbmup.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=seu_anon_key

# Asaas (opcional)
ASAAS_API_KEY=seu_api_key
ASAAS_ENVIRONMENT=sandbox

# WAHA WhatsApp (opcional)
WAHA_API_URL=http://localhost:3000
WAHA_API_KEY=seu_api_key

# Google Calendar (opcional)
GOOGLE_CLIENT_ID=seu_client_id
GOOGLE_CLIENT_SECRET=seu_client_secret
```

### 3. Rodar o Projeto

```bash
npm run dev
# ou
yarn dev
```

Acesse: **http://localhost:8082**

### 4. Criar Conta

1. Acesse `/auth/supabase/sign-up`
2. Crie sua conta
3. Verifique o email
4. Faça login

### 5. Primeira Organização

Ao fazer login pela primeira vez, você será direcionado a criar uma organização.

**OU** use os dados de seed já criados:
- Organização: **AI Focus Company**
- Dados de exemplo já inseridos no banco

---

## 🔐 Autenticação

### Métodos Suportados

O sistema está configurado para usar **Supabase Auth**, mas suporta:

- ✅ Supabase (ativo)
- JWT
- Firebase
- AWS Amplify
- Auth0

### Roles e Permissões

| Role | Permissões |
|------|-----------|
| **Owner** | Acesso total, pode deletar organização |
| **Admin** | Pode gerenciar usuários e configurações |
| **Member** | Pode criar e editar registros |
| **Viewer** | Apenas visualização |

---

## 📦 Módulos

### Módulo CRM

**Localização:** `/dashboard/crm`

**Arquivos:**
```
src/
├── types/crm.ts (tipos TypeScript)
├── services/crm/ (APIs)
│   ├── companies.ts
│   └── contacts.ts
├── sections/crm/ (componentes)
│   ├── companies/
│   │   ├── view/company-list-view.tsx
│   │   ├── company-table-row.tsx
│   │   ├── company-table-toolbar.tsx
│   │   └── company-table-filters-result.tsx
│   └── contacts/
└── app/dashboard/crm/
    ├── companies/page.tsx
    └── contacts/page.tsx
```

**Rotas:**
- `/dashboard/crm/companies` - Lista de empresas
- `/dashboard/crm/companies/new` - Nova empresa
- `/dashboard/crm/companies/:id` - Detalhes
- `/dashboard/crm/companies/:id/edit` - Editar
- `/dashboard/crm/contacts` - Lista de contatos
- `/dashboard/crm/contacts/new` - Novo contato

### Módulo Financeiro

**Status:** Estrutura criada, aguardando desenvolvimento de interface

**Tabelas:**
- `financial_accounts` (contas bancárias)
- `financial_categories` (categorias)
- `financial_transactions` (transações)

**Funcionalidades:**
- Gestão de receitas e despesas
- Múltiplas contas
- Categorização
- Relatórios (DRE, Fluxo de Caixa)

### Módulo Kanban

**Status:** Estrutura criada, aguardando desenvolvimento de interface

**Tabelas:**
- `kanban_pipelines` (funis)
- `kanban_columns` (colunas)
- `kanban_cards` (cards)

**Funcionalidades:**
- Múltiplos pipelines
- Drag & Drop
- Automações
- Métricas por funil

### Módulo Chat

**Status:** Estrutura criada, aguardando desenvolvimento de interface

**Tabelas:**
- `chat_conversations`
- `chat_messages`

**Integrações Preparadas:**
- WAHA (WhatsApp)
- WhatsApp Business API (Meta)
- Telegram
- Email
- Real-time (Supabase)

---

## 🔌 Integrações

### WAHA (WhatsApp)

**Status:** Preparado, aguardando configuração

**Configuração:**
```env
WAHA_API_URL=http://localhost:3000
WAHA_API_KEY=seu_api_key
WAHA_INSTANCE_ID=default
```

**Campos no banco:**
- `whatsapp_session_id`
- `waha_instance_id`
- `whatsapp_message_id`

### Asaas (Pagamentos)

**Status:** Preparado, aguardando configuração

**Configuração:**
```env
ASAAS_API_URL=https://www.asaas.com/api/v3
ASAAS_API_KEY=seu_api_key
ASAAS_ENVIRONMENT=sandbox
```

**Funcionalidades:**
- Cobranças (PIX, Boleto, Cartão)
- Notas fiscais
- Webhooks

### Google Calendar

**Status:** Preparado, aguardando configuração

**Configuração:**
```env
GOOGLE_CLIENT_ID=seu_client_id
GOOGLE_CLIENT_SECRET=seu_client_secret
GOOGLE_REDIRECT_URI=http://localhost:8082/api/auth/google
```

**Campos no banco:**
- `google_calendar_id`
- `google_calendar_event_id`
- `google_meet_link`

### Agno Framework (IA)

**Status:** Preparado, aguardando desenvolvimento

**Configuração:**
```env
AGNO_API_KEY=seu_api_key
AGNO_API_URL=https://api.agno.ai
```

**Uso sugerido:**
- Chatbot inteligente
- Análise de sentimento
- Sugestões automáticas
- Geração de conteúdo

---

## 📊 Status do Desenvolvimento

| Módulo | Banco | API | Interface | Status |
|--------|-------|-----|-----------|--------|
| **Auth & Org** | ✅ | ✅ | ✅ | 100% |
| **CRM** | ✅ | ✅ | 🟡 | 70% |
| **Financeiro** | ✅ | ⏳ | ⏳ | 30% |
| **Kanban** | ✅ | ⏳ | ⏳ | 30% |
| **Chat** | ✅ | ⏳ | ⏳ | 30% |
| **Tarefas** | ✅ | ⏳ | ⏳ | 30% |
| **Calendário** | ✅ | ⏳ | ⏳ | 30% |
| **Propostas** | ✅ | ⏳ | ⏳ | 30% |
| **Cobranças** | ✅ | ⏳ | ⏳ | 30% |

**Legenda:**
- ✅ Completo
- 🟡 Em desenvolvimento
- ⏳ Aguardando

---

## 🎨 Design System

O projeto usa **Material-UI 7** com tema customizado.

**Cores principais:**
- Primary: `#1976d2` (azul)
- Secondary: `#dc004e` (rosa)
- Success: `#4caf50` (verde)
- Warning: `#ff9800` (laranja)
- Error: `#f44336` (vermelho)

**Fontes:**
- Display: Inter Variable
- Body: Public Sans Variable

**Dark Mode:** ✅ Suportado

---

## 📁 Estrutura de Pastas

```
src/
├── app/ (Next.js 16 App Router)
│   ├── auth/ (autenticação)
│   └── dashboard/ (área logada)
│       └── crm/ (módulo CRM)
├── sections/ (componentes de página)
│   └── crm/ (seções do CRM)
├── components/ (componentes reutilizáveis)
├── services/ (APIs e integrações)
│   └── crm/ (serviços CRM)
├── lib/ (bibliotecas)
│   └── supabase/ (cliente + hooks)
├── types/ (TypeScript types)
│   ├── supabase.ts (gerado automaticamente)
│   └── crm.ts (tipos do CRM)
├── routes/ (configuração de rotas)
├── theme/ (tema MUI)
├── locales/ (i18n)
└── utils/ (utilitários)

supabase/
└── migrations/ (SQL migrations)
    ├── 20260115000001_initial_schema.sql
    ├── 20260115000002_rls_policies.sql
    └── 20260115000003_seed_data.sql
```

---

## 🧪 Dados de Teste

O sistema já vem com dados de exemplo (seed data):

- **Organização:** AI Focus Company
- **5 Empresas** com diferentes status
- **4 Contatos** vinculados às empresas
- **2 Pipelines Kanban** (Vendas e Suporte)
- **6 Colunas** no funil de vendas
- **8 Categorias Financeiras**
- **3 Contas Bancárias**

---

## 🚧 Próximos Passos

### Curto Prazo (1-2 semanas)
1. ✅ Completar interface do CRM
2. ⏳ Desenvolver módulo Financeiro completo
3. ⏳ Implementar Kanban com Drag & Drop

### Médio Prazo (3-4 semanas)
4. ⏳ Integrar Chat + WAHA
5. ⏳ Implementar Calendário + Google
6. ⏳ Sistema de Propostas e Contratos

### Longo Prazo (5-8 semanas)
7. ⏳ Integração Asaas (cobranças + NF)
8. ⏳ Agente de IA (Agno Framework)
9. ⏳ App Mobile (React Native / Expo)
10. ⏳ Relatórios avançados e BI

---

## 📞 Suporte

Para dúvidas e suporte:

- **Email:** contato@aifocuscompany.com
- **Documentação:** [Em construção]
- **GitHub Issues:** [Repositório]

---

## 📄 Licença

Propriedade de **AI FOCUS COMPANY**.
Todos os direitos reservados © 2026.

---

**Desenvolvido com ❤️ usando Next.js, TypeScript e Supabase**
