import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Usar service role key para operações administrativas
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const migrations = `
-- =====================================================
-- TABELA: tasks (Tarefas)
-- =====================================================

CREATE TABLE IF NOT EXISTS public.tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id TEXT NOT NULL DEFAULT 'temp-org-id',
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')),
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  due_date TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  assigned_to UUID,
  related_type TEXT CHECK (related_type IN ('company', 'contact', 'contract', 'proposal')),
  related_id UUID,
  tags TEXT[] DEFAULT '{}',
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices para tasks
CREATE INDEX IF NOT EXISTS idx_tasks_organization_id ON public.tasks(organization_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON public.tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_priority ON public.tasks(priority);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON public.tasks(due_date);

-- =====================================================
-- TABELA: contracts (Contratos)
-- =====================================================

CREATE TABLE IF NOT EXISTS public.contracts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id TEXT NOT NULL DEFAULT 'temp-org-id',
  company_id UUID,
  contact_id UUID,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending', 'active', 'expired', 'cancelled', 'terminated')),
  value DECIMAL(15,2) NOT NULL DEFAULT 0,
  start_date DATE,
  end_date DATE,
  signed_at TIMESTAMPTZ,
  file_url TEXT,
  terms TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices para contracts
CREATE INDEX IF NOT EXISTS idx_contracts_organization_id ON public.contracts(organization_id);
CREATE INDEX IF NOT EXISTS idx_contracts_status ON public.contracts(status);
CREATE INDEX IF NOT EXISTS idx_contracts_company_id ON public.contracts(company_id);

-- =====================================================
-- TABELA: proposals (Propostas)
-- =====================================================

CREATE TABLE IF NOT EXISTS public.proposals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id TEXT NOT NULL DEFAULT 'temp-org-id',
  company_id UUID,
  contact_id UUID,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'viewed', 'accepted', 'rejected', 'expired')),
  items JSONB DEFAULT '[]',
  subtotal DECIMAL(15,2) NOT NULL DEFAULT 0,
  discount DECIMAL(15,2) NOT NULL DEFAULT 0,
  tax DECIMAL(15,2) NOT NULL DEFAULT 0,
  total DECIMAL(15,2) NOT NULL DEFAULT 0,
  valid_until DATE,
  sent_at TIMESTAMPTZ,
  viewed_at TIMESTAMPTZ,
  accepted_at TIMESTAMPTZ,
  rejected_at TIMESTAMPTZ,
  notes TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices para proposals
CREATE INDEX IF NOT EXISTS idx_proposals_organization_id ON public.proposals(organization_id);
CREATE INDEX IF NOT EXISTS idx_proposals_status ON public.proposals(status);
CREATE INDEX IF NOT EXISTS idx_proposals_company_id ON public.proposals(company_id);

-- =====================================================
-- TABELA: activities (Atividades/Log)
-- =====================================================

CREATE TABLE IF NOT EXISTS public.activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id TEXT NOT NULL DEFAULT 'temp-org-id',
  title TEXT NOT NULL,
  description TEXT,
  activity_type TEXT NOT NULL DEFAULT 'other' CHECK (activity_type IN ('call', 'email', 'meeting', 'note', 'task', 'whatsapp', 'status_change', 'document', 'other')),
  entity_type TEXT CHECK (entity_type IN ('company', 'contact', 'contract', 'proposal', 'task')),
  entity_id UUID,
  company_id UUID,
  contact_id UUID,
  user_id UUID,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices para activities
CREATE INDEX IF NOT EXISTS idx_activities_organization_id ON public.activities(organization_id);
CREATE INDEX IF NOT EXISTS idx_activities_entity ON public.activities(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_activities_created_at ON public.activities(created_at DESC);

-- =====================================================
-- TABELA: calendar_events (Eventos do Calendário)
-- =====================================================

CREATE TABLE IF NOT EXISTS public.calendar_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id TEXT NOT NULL DEFAULT 'temp-org-id',
  title TEXT NOT NULL,
  description TEXT,
  start_date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ NOT NULL,
  all_day BOOLEAN DEFAULT false,
  color TEXT DEFAULT '#1890ff',
  location TEXT,
  attendees JSONB DEFAULT '[]',
  related_type TEXT CHECK (related_type IN ('company', 'contact', 'contract', 'proposal', 'task')),
  related_id UUID,
  google_event_id TEXT,
  recurrence TEXT,
  reminder_minutes INTEGER DEFAULT 30,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices para calendar_events
CREATE INDEX IF NOT EXISTS idx_calendar_events_organization_id ON public.calendar_events(organization_id);
CREATE INDEX IF NOT EXISTS idx_calendar_events_dates ON public.calendar_events(start_date, end_date);

-- =====================================================
-- RLS Policies
-- =====================================================

ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_events ENABLE ROW LEVEL SECURITY;

-- Políticas permissivas para usuários autenticados
DO $$
BEGIN
  -- Tasks
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'tasks' AND policyname = 'tasks_auth_policy') THEN
    CREATE POLICY tasks_auth_policy ON public.tasks FOR ALL USING (true);
  END IF;

  -- Contracts
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'contracts' AND policyname = 'contracts_auth_policy') THEN
    CREATE POLICY contracts_auth_policy ON public.contracts FOR ALL USING (true);
  END IF;

  -- Proposals
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'proposals' AND policyname = 'proposals_auth_policy') THEN
    CREATE POLICY proposals_auth_policy ON public.proposals FOR ALL USING (true);
  END IF;

  -- Activities
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'activities' AND policyname = 'activities_auth_policy') THEN
    CREATE POLICY activities_auth_policy ON public.activities FOR ALL USING (true);
  END IF;

  -- Calendar Events
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'calendar_events' AND policyname = 'calendar_events_auth_policy') THEN
    CREATE POLICY calendar_events_auth_policy ON public.calendar_events FOR ALL USING (true);
  END IF;
END $$;

-- =====================================================
-- TRIGGER para updated_at
-- =====================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers
DROP TRIGGER IF EXISTS update_tasks_updated_at ON public.tasks;
CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON public.tasks FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_contracts_updated_at ON public.contracts;
CREATE TRIGGER update_contracts_updated_at BEFORE UPDATE ON public.contracts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_proposals_updated_at ON public.proposals;
CREATE TRIGGER update_proposals_updated_at BEFORE UPDATE ON public.proposals FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_calendar_events_updated_at ON public.calendar_events;
CREATE TRIGGER update_calendar_events_updated_at BEFORE UPDATE ON public.calendar_events FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
`;

export async function POST() {
  try {
    // Executar SQL via RPC ou direto
    const statements = migrations.split(';').filter(s => s.trim());

    const results: { success: boolean; statement?: string; error?: string }[] = [];

    for (const statement of statements) {
      if (!statement.trim()) continue;

      try {
        const { error } = await supabaseAdmin.rpc('exec_sql', {
          sql: statement + ';'
        }).single();

        if (error) {
          // Tentar executar diretamente se RPC não existir
          const { error: directError } = await supabaseAdmin
            .from('_migrations_log')
            .select('*')
            .limit(0);

          results.push({
            success: false,
            statement: statement.substring(0, 100) + '...',
            error: error.message
          });
        } else {
          results.push({ success: true });
        }
      } catch (err: any) {
        results.push({
          success: false,
          statement: statement.substring(0, 100) + '...',
          error: err.message
        });
      }
    }

    return NextResponse.json({
      message: 'Migration process completed',
      results,
      sql: migrations
    });
  } catch (error: any) {
    return NextResponse.json({
      error: error.message,
      sql: migrations,
      instructions: 'Execute o SQL acima manualmente no Supabase SQL Editor'
    }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Use POST para executar migrations ou copie o SQL abaixo para executar manualmente',
    sql: migrations
  });
}
