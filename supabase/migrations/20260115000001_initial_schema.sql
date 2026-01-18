-- =====================================================
-- AI FOCUS COMPANY CRM - SCHEMA COMPLETO
-- Sistema Multi-tenant com RLS
-- =====================================================

-- Habilitar extensões necessárias
-- CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
-- CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =====================================================
-- 1. TABELAS BASE - MULTI-TENANT
-- =====================================================

-- Tabela de Organizações (Multi-tenant)
CREATE TABLE IF NOT EXISTS organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    logo_url TEXT,
    plan VARCHAR(50) DEFAULT 'free' CHECK (plan IN ('free', 'starter', 'professional', 'enterprise')),
    settings JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Membros da Organização
CREATE TABLE IF NOT EXISTS organization_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    role VARCHAR(50) DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member', 'viewer')),
    permissions JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    invited_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    joined_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(organization_id, user_id)
);

-- =====================================================
-- 2. MÓDULO CRM - CLIENTES E CONTATOS
-- =====================================================

-- Tabela de Clientes/Empresas
CREATE TABLE IF NOT EXISTS crm_companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    legal_name VARCHAR(255),
    document VARCHAR(50), -- CNPJ/CPF
    document_type VARCHAR(20) CHECK (document_type IN ('cpf', 'cnpj')),
    email VARCHAR(255),
    phone VARCHAR(50),
    website TEXT,
    industry VARCHAR(100),
    company_size VARCHAR(50),
    annual_revenue DECIMAL(15,2),
    logo_url TEXT,

    -- Endereço
    address_street TEXT,
    address_number VARCHAR(20),
    address_complement TEXT,
    address_neighborhood VARCHAR(100),
    address_city VARCHAR(100),
    address_state VARCHAR(2),
    address_zipcode VARCHAR(20),
    address_country VARCHAR(50) DEFAULT 'Brasil',

    -- Informações fiscais
    state_registration VARCHAR(50),
    municipal_registration VARCHAR(50),
    tax_regime VARCHAR(50),

    -- Status e relacionamento
    status VARCHAR(50) DEFAULT 'lead' CHECK (status IN ('lead', 'prospect', 'customer', 'inactive')),
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    lifecycle_stage VARCHAR(50),
    source VARCHAR(100),

    -- Responsável
    owner_id UUID REFERENCES auth.users(id),

    -- Metadados
    tags TEXT[],
    custom_fields JSONB DEFAULT '{}',
    notes TEXT,

    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id),
    updated_by UUID REFERENCES auth.users(id)
);

-- Tabela de Contatos
CREATE TABLE IF NOT EXISTS crm_contacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    company_id UUID REFERENCES crm_companies(id) ON DELETE SET NULL,

    -- Dados pessoais
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100),
    full_name VARCHAR(255) GENERATED ALWAYS AS (first_name || ' ' || COALESCE(last_name, '')) STORED,
    email VARCHAR(255),
    phone VARCHAR(50),
    mobile VARCHAR(50),
    whatsapp VARCHAR(50),

    -- Cargo e relacionamento
    job_title VARCHAR(100),
    department VARCHAR(100),
    is_decision_maker BOOLEAN DEFAULT false,

    -- Redes sociais
    linkedin_url TEXT,
    facebook_url TEXT,
    instagram_url TEXT,

    -- Status
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'bounced')),

    -- Avatar
    avatar_url TEXT,

    -- Responsável
    owner_id UUID REFERENCES auth.users(id),

    -- Metadados
    tags TEXT[],
    custom_fields JSONB DEFAULT '{}',
    notes TEXT,

    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id),
    updated_by UUID REFERENCES auth.users(id)
);

-- =====================================================
-- 3. MÓDULO FINANCEIRO
-- =====================================================

-- Tabela de Categorias Financeiras
CREATE TABLE IF NOT EXISTS financial_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('income', 'expense')),
    parent_id UUID REFERENCES financial_categories(id),
    color VARCHAR(7),
    icon VARCHAR(50),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Contas Bancárias
CREATE TABLE IF NOT EXISTS financial_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(50) CHECK (type IN ('checking', 'savings', 'credit_card', 'cash', 'investment')),
    bank_name VARCHAR(100),
    bank_code VARCHAR(10),
    agency VARCHAR(20),
    account_number VARCHAR(50),
    initial_balance DECIMAL(15,2) DEFAULT 0,
    current_balance DECIMAL(15,2) DEFAULT 0,
    currency VARCHAR(3) DEFAULT 'BRL',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Transações Financeiras
CREATE TABLE IF NOT EXISTS financial_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    account_id UUID REFERENCES financial_accounts(id),
    category_id UUID REFERENCES financial_categories(id),

    -- Dados da transação
    type VARCHAR(20) NOT NULL CHECK (type IN ('income', 'expense', 'transfer')),
    amount DECIMAL(15,2) NOT NULL,
    description TEXT NOT NULL,

    -- Datas
    transaction_date DATE NOT NULL,
    due_date DATE,
    paid_date DATE,

    -- Status
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'overdue', 'cancelled')),

    -- Recorrência
    is_recurring BOOLEAN DEFAULT false,
    recurrence_type VARCHAR(20) CHECK (recurrence_type IN ('daily', 'weekly', 'monthly', 'yearly')),
    recurrence_end_date DATE,

    -- Relacionamentos
    company_id UUID REFERENCES crm_companies(id),
    contact_id UUID REFERENCES crm_contacts(id),

    -- Anexos e notas
    attachments JSONB DEFAULT '[]',
    notes TEXT,
    tags TEXT[],

    -- Centro de custo
    cost_center VARCHAR(100),
    project_id UUID,

    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id)
);

-- =====================================================
-- 4. MÓDULO KANBAN - MÚLTIPLOS FUNIS
-- =====================================================

-- Tabela de Pipelines (Funis)
CREATE TABLE IF NOT EXISTS kanban_pipelines (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    type VARCHAR(50) CHECK (type IN ('sales', 'support', 'recruitment', 'custom')),
    color VARCHAR(7),
    icon VARCHAR(50),
    is_active BOOLEAN DEFAULT true,
    position INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Colunas do Kanban
CREATE TABLE IF NOT EXISTS kanban_columns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pipeline_id UUID NOT NULL REFERENCES kanban_pipelines(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    color VARCHAR(7),
    position INTEGER NOT NULL,
    is_final_stage BOOLEAN DEFAULT false,
    automation_rules JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Cards do Kanban
CREATE TABLE IF NOT EXISTS kanban_cards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    pipeline_id UUID NOT NULL REFERENCES kanban_pipelines(id) ON DELETE CASCADE,
    column_id UUID NOT NULL REFERENCES kanban_columns(id),

    -- Dados do card
    title VARCHAR(255) NOT NULL,
    description TEXT,
    value DECIMAL(15,2),
    priority VARCHAR(20) CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    position INTEGER,

    -- Relacionamentos
    company_id UUID REFERENCES crm_companies(id),
    contact_id UUID REFERENCES crm_contacts(id),

    -- Responsáveis
    owner_id UUID REFERENCES auth.users(id),
    assigned_to UUID[] DEFAULT '{}',

    -- Datas
    due_date TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,

    -- Status
    is_archived BOOLEAN DEFAULT false,

    -- Metadados
    tags TEXT[],
    custom_fields JSONB DEFAULT '{}',
    attachments JSONB DEFAULT '[]',

    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id)
);

-- =====================================================
-- 5. MÓDULO CHAT E MENSAGENS
-- =====================================================

-- Tabela de Conversas
CREATE TABLE IF NOT EXISTS chat_conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,

    -- Relacionamento com cliente
    company_id UUID REFERENCES crm_companies(id),
    contact_id UUID REFERENCES crm_contacts(id),

    -- Dados da conversa
    title VARCHAR(255),
    channel VARCHAR(50) CHECK (channel IN ('whatsapp', 'telegram', 'chat', 'email', 'phone')),
    channel_identifier VARCHAR(100), -- Phone number, email, etc

    -- Status
    status VARCHAR(50) DEFAULT 'open' CHECK (status IN ('open', 'pending', 'resolved', 'closed')),
    priority VARCHAR(20) CHECK (priority IN ('low', 'medium', 'high', 'urgent')),

    -- Atribuição
    assigned_to UUID REFERENCES auth.users(id),

    -- WhatsApp específico
    whatsapp_session_id VARCHAR(100),
    waha_instance_id VARCHAR(100),

    -- Metadados
    tags TEXT[],
    last_message_at TIMESTAMP WITH TIME ZONE,
    unread_count INTEGER DEFAULT 0,

    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Mensagens
CREATE TABLE IF NOT EXISTS chat_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    conversation_id UUID NOT NULL REFERENCES chat_conversations(id) ON DELETE CASCADE,

    -- Remetente
    sender_id UUID REFERENCES auth.users(id),
    sender_type VARCHAR(20) CHECK (sender_type IN ('user', 'contact', 'system', 'bot')),

    -- Conteúdo
    content TEXT,
    content_type VARCHAR(50) DEFAULT 'text' CHECK (content_type IN ('text', 'image', 'file', 'audio', 'video', 'location')),

    -- Anexos
    attachments JSONB DEFAULT '[]',

    -- Status
    is_read BOOLEAN DEFAULT false,
    is_deleted BOOLEAN DEFAULT false,

    -- WhatsApp específico
    whatsapp_message_id VARCHAR(100),
    quoted_message_id UUID REFERENCES chat_messages(id),

    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 6. MÓDULO DE TAREFAS E CALENDÁRIO
-- =====================================================

-- Tabela de Tarefas
CREATE TABLE IF NOT EXISTS tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,

    -- Dados da tarefa
    title VARCHAR(255) NOT NULL,
    description TEXT,
    priority VARCHAR(20) CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    status VARCHAR(50) DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'review', 'done', 'cancelled')),

    -- Datas
    start_date TIMESTAMP WITH TIME ZONE,
    due_date TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,

    -- Relacionamentos
    company_id UUID REFERENCES crm_companies(id),
    contact_id UUID REFERENCES crm_contacts(id),
    kanban_card_id UUID REFERENCES kanban_cards(id),
    parent_task_id UUID REFERENCES tasks(id),

    -- Atribuição
    assigned_to UUID REFERENCES auth.users(id),

    -- Google Calendar
    google_calendar_event_id VARCHAR(255),
    google_calendar_synced_at TIMESTAMP WITH TIME ZONE,

    -- Metadados
    tags TEXT[],
    attachments JSONB DEFAULT '[]',

    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id)
);

-- Tabela de Eventos do Calendário
CREATE TABLE IF NOT EXISTS calendar_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,

    -- Dados do evento
    title VARCHAR(255) NOT NULL,
    description TEXT,
    location TEXT,

    -- Datas
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE NOT NULL,
    is_all_day BOOLEAN DEFAULT false,

    -- Recorrência
    is_recurring BOOLEAN DEFAULT false,
    recurrence_rule TEXT, -- iCal RRULE format

    -- Relacionamentos
    company_id UUID REFERENCES crm_companies(id),
    contact_id UUID REFERENCES crm_contacts(id),
    task_id UUID REFERENCES tasks(id),

    -- Participantes
    organizer_id UUID REFERENCES auth.users(id),
    attendees JSONB DEFAULT '[]',

    -- Google Calendar
    google_calendar_id VARCHAR(255),
    google_calendar_event_id VARCHAR(255),
    google_meet_link TEXT,

    -- Status
    status VARCHAR(50) DEFAULT 'confirmed' CHECK (status IN ('tentative', 'confirmed', 'cancelled')),

    -- Metadados
    color VARCHAR(7),
    tags TEXT[],

    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id)
);

-- =====================================================
-- 7. MÓDULO DE PROPOSTAS E CONTRATOS
-- =====================================================

-- Tabela de Templates de Proposta/Contrato
CREATE TABLE IF NOT EXISTS document_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) CHECK (type IN ('proposal', 'contract', 'invoice', 'quote')),
    content TEXT NOT NULL,
    variables JSONB DEFAULT '[]',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Propostas
CREATE TABLE IF NOT EXISTS proposals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,

    -- Identificação
    proposal_number VARCHAR(50) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,

    -- Relacionamentos
    company_id UUID NOT NULL REFERENCES crm_companies(id),
    contact_id UUID REFERENCES crm_contacts(id),
    template_id UUID REFERENCES document_templates(id),

    -- Valores
    subtotal DECIMAL(15,2) NOT NULL DEFAULT 0,
    discount DECIMAL(15,2) DEFAULT 0,
    tax DECIMAL(15,2) DEFAULT 0,
    total DECIMAL(15,2) NOT NULL DEFAULT 0,

    -- Conteúdo
    content TEXT,
    items JSONB DEFAULT '[]',
    terms TEXT,

    -- Datas
    issue_date DATE NOT NULL,
    expiry_date DATE,
    accepted_date DATE,

    -- Status
    status VARCHAR(50) DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'viewed', 'accepted', 'rejected', 'expired')),

    -- Assinatura
    signature_url TEXT,
    signed_at TIMESTAMP WITH TIME ZONE,
    signed_by VARCHAR(255),

    -- Metadados
    notes TEXT,
    attachments JSONB DEFAULT '[]',

    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id)
);

-- Tabela de Contratos
CREATE TABLE IF NOT EXISTS contracts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,

    -- Identificação
    contract_number VARCHAR(50) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,

    -- Relacionamentos
    company_id UUID NOT NULL REFERENCES crm_companies(id),
    contact_id UUID REFERENCES crm_contacts(id),
    proposal_id UUID REFERENCES proposals(id),
    template_id UUID REFERENCES document_templates(id),

    -- Valores
    contract_value DECIMAL(15,2) NOT NULL,

    -- Conteúdo
    content TEXT,
    terms TEXT,

    -- Datas
    start_date DATE NOT NULL,
    end_date DATE,
    signed_date DATE,

    -- Status
    status VARCHAR(50) DEFAULT 'draft' CHECK (status IN ('draft', 'pending_signature', 'active', 'expired', 'cancelled', 'completed')),

    -- Assinatura
    signature_url TEXT,
    signed_at TIMESTAMP WITH TIME ZONE,
    signed_by VARCHAR(255),

    -- Renovação
    is_renewable BOOLEAN DEFAULT false,
    renewal_reminder_days INTEGER,

    -- Metadados
    notes TEXT,
    attachments JSONB DEFAULT '[]',

    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id)
);

-- =====================================================
-- 8. MÓDULO DE PAGAMENTOS E COBRANÇAS (ASAAS)
-- =====================================================

-- Tabela de Cobranças
CREATE TABLE IF NOT EXISTS billing_charges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,

    -- Relacionamentos
    company_id UUID NOT NULL REFERENCES crm_companies(id),
    contact_id UUID REFERENCES crm_contacts(id),
    contract_id UUID REFERENCES contracts(id),

    -- Identificação
    charge_number VARCHAR(50) UNIQUE NOT NULL,

    -- Dados da cobrança
    description TEXT NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    due_date DATE NOT NULL,

    -- Status
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'overdue', 'paid', 'cancelled')),

    -- Asaas Integration
    asaas_charge_id VARCHAR(100),
    asaas_payment_url TEXT,
    asaas_bank_slip_url TEXT,
    asaas_pix_code TEXT,
    asaas_pix_qrcode TEXT,

    -- Método de pagamento
    payment_method VARCHAR(50) CHECK (payment_method IN ('boleto', 'pix', 'credit_card', 'debit_card', 'transfer')),

    -- Dados de pagamento
    paid_at TIMESTAMP WITH TIME ZONE,
    paid_value DECIMAL(15,2),

    -- Juros e multa
    fine DECIMAL(15,2) DEFAULT 0,
    interest DECIMAL(15,2) DEFAULT 0,

    -- Notas
    notes TEXT,

    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Notas Fiscais
CREATE TABLE IF NOT EXISTS fiscal_invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,

    -- Relacionamentos
    company_id UUID NOT NULL REFERENCES crm_companies(id),
    charge_id UUID REFERENCES billing_charges(id),

    -- Identificação
    invoice_number VARCHAR(50),
    series VARCHAR(10),

    -- Dados da NF
    issue_date DATE NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    description TEXT,

    -- Status
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'issued', 'cancelled', 'error')),

    -- Asaas Integration
    asaas_invoice_id VARCHAR(100),
    asaas_xml_url TEXT,
    asaas_pdf_url TEXT,

    -- Chave de acesso
    access_key VARCHAR(44),

    -- Impostos
    taxes JSONB DEFAULT '{}',

    -- Metadados
    notes TEXT,

    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 9. MÓDULO DE ATIVIDADES E LOGS
-- =====================================================

-- Tabela de Atividades
CREATE TABLE IF NOT EXISTS activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,

    -- Tipo de atividade
    activity_type VARCHAR(50) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID NOT NULL,

    -- Descrição
    title VARCHAR(255) NOT NULL,
    description TEXT,

    -- Relacionamentos
    company_id UUID REFERENCES crm_companies(id),
    contact_id UUID REFERENCES crm_contacts(id),

    -- Usuário
    user_id UUID REFERENCES auth.users(id),

    -- Metadados
    metadata JSONB DEFAULT '{}',

    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 10. ÍNDICES PARA PERFORMANCE
-- =====================================================

-- Índices de Organizations
CREATE INDEX idx_organizations_slug ON organizations(slug);
CREATE INDEX idx_organization_members_org_id ON organization_members(organization_id);
CREATE INDEX idx_organization_members_user_id ON organization_members(user_id);

-- Índices de CRM
CREATE INDEX idx_crm_companies_org_id ON crm_companies(organization_id);
CREATE INDEX idx_crm_companies_status ON crm_companies(status);
CREATE INDEX idx_crm_companies_owner_id ON crm_companies(owner_id);
CREATE INDEX idx_crm_contacts_org_id ON crm_contacts(organization_id);
CREATE INDEX idx_crm_contacts_company_id ON crm_contacts(company_id);

-- Índices Financeiro
CREATE INDEX idx_financial_transactions_org_id ON financial_transactions(organization_id);
CREATE INDEX idx_financial_transactions_date ON financial_transactions(transaction_date);
CREATE INDEX idx_financial_transactions_type ON financial_transactions(type);
CREATE INDEX idx_financial_transactions_status ON financial_transactions(status);

-- Índices Kanban
CREATE INDEX idx_kanban_pipelines_org_id ON kanban_pipelines(organization_id);
CREATE INDEX idx_kanban_cards_org_id ON kanban_cards(organization_id);
CREATE INDEX idx_kanban_cards_pipeline_id ON kanban_cards(pipeline_id);
CREATE INDEX idx_kanban_cards_column_id ON kanban_cards(column_id);

-- Índices Chat
CREATE INDEX idx_chat_conversations_org_id ON chat_conversations(organization_id);
CREATE INDEX idx_chat_conversations_status ON chat_conversations(status);
CREATE INDEX idx_chat_messages_conversation_id ON chat_messages(conversation_id);
CREATE INDEX idx_chat_messages_created_at ON chat_messages(created_at);

-- Índices Tarefas e Calendário
CREATE INDEX idx_tasks_org_id ON tasks(organization_id);
CREATE INDEX idx_tasks_assigned_to ON tasks(assigned_to);
CREATE INDEX idx_tasks_due_date ON tasks(due_date);
CREATE INDEX idx_calendar_events_org_id ON calendar_events(organization_id);
CREATE INDEX idx_calendar_events_start_time ON calendar_events(start_time);

-- Índices Propostas e Contratos
CREATE INDEX idx_proposals_org_id ON proposals(organization_id);
CREATE INDEX idx_proposals_company_id ON proposals(company_id);
CREATE INDEX idx_contracts_org_id ON contracts(organization_id);
CREATE INDEX idx_contracts_company_id ON contracts(company_id);

-- Índices Billing
CREATE INDEX idx_billing_charges_org_id ON billing_charges(organization_id);
CREATE INDEX idx_billing_charges_status ON billing_charges(status);
CREATE INDEX idx_billing_charges_due_date ON billing_charges(due_date);

-- =====================================================
-- 11. FUNCTIONS E TRIGGERS
-- =====================================================

-- Function para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Aplicar trigger em todas as tabelas relevantes
CREATE TRIGGER update_organizations_updated_at BEFORE UPDATE ON organizations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_organization_members_updated_at BEFORE UPDATE ON organization_members FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_crm_companies_updated_at BEFORE UPDATE ON crm_companies FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_crm_contacts_updated_at BEFORE UPDATE ON crm_contacts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_financial_accounts_updated_at BEFORE UPDATE ON financial_accounts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_financial_transactions_updated_at BEFORE UPDATE ON financial_transactions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_kanban_pipelines_updated_at BEFORE UPDATE ON kanban_pipelines FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_kanban_cards_updated_at BEFORE UPDATE ON kanban_cards FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_chat_conversations_updated_at BEFORE UPDATE ON chat_conversations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_calendar_events_updated_at BEFORE UPDATE ON calendar_events FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_proposals_updated_at BEFORE UPDATE ON proposals FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_contracts_updated_at BEFORE UPDATE ON contracts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_billing_charges_updated_at BEFORE UPDATE ON billing_charges FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_fiscal_invoices_updated_at BEFORE UPDATE ON fiscal_invoices FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function para atualizar saldo da conta
CREATE OR REPLACE FUNCTION update_account_balance()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        IF NEW.status = 'paid' THEN
            UPDATE financial_accounts
            SET current_balance = current_balance +
                CASE
                    WHEN NEW.type = 'income' THEN NEW.amount
                    WHEN NEW.type = 'expense' THEN -NEW.amount
                    ELSE 0
                END
            WHERE id = NEW.account_id;
        END IF;
    ELSIF TG_OP = 'UPDATE' THEN
        IF OLD.status != 'paid' AND NEW.status = 'paid' THEN
            UPDATE financial_accounts
            SET current_balance = current_balance +
                CASE
                    WHEN NEW.type = 'income' THEN NEW.amount
                    WHEN NEW.type = 'expense' THEN -NEW.amount
                    ELSE 0
                END
            WHERE id = NEW.account_id;
        ELSIF OLD.status = 'paid' AND NEW.status != 'paid' THEN
            UPDATE financial_accounts
            SET current_balance = current_balance -
                CASE
                    WHEN OLD.type = 'income' THEN OLD.amount
                    WHEN OLD.type = 'expense' THEN -OLD.amount
                    ELSE 0
                END
            WHERE id = OLD.account_id;
        END IF;
    END IF;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_account_balance_trigger
AFTER INSERT OR UPDATE ON financial_transactions
FOR EACH ROW EXECUTE FUNCTION update_account_balance();

-- =====================================================
-- 12. COMENTÁRIOS NAS TABELAS
-- =====================================================

COMMENT ON TABLE organizations IS 'Organizações multi-tenant';
COMMENT ON TABLE crm_companies IS 'Empresas/Clientes do CRM';
COMMENT ON TABLE crm_contacts IS 'Contatos do CRM';
COMMENT ON TABLE financial_transactions IS 'Transações financeiras (receitas e despesas)';
COMMENT ON TABLE kanban_pipelines IS 'Funis/Pipelines do Kanban';
COMMENT ON TABLE kanban_cards IS 'Cards do Kanban';
COMMENT ON TABLE chat_conversations IS 'Conversas do chat (WhatsApp, etc)';
COMMENT ON TABLE tasks IS 'Tarefas e To-Dos';
COMMENT ON TABLE calendar_events IS 'Eventos do calendário';
COMMENT ON TABLE proposals IS 'Propostas comerciais';
COMMENT ON TABLE contracts IS 'Contratos';
COMMENT ON TABLE billing_charges IS 'Cobranças (integrado com Asaas)';
COMMENT ON TABLE fiscal_invoices IS 'Notas fiscais';
