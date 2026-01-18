import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://hptcvqahamiurmawbmup.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhwdGN2cWFoYW1pdXJtYXdibXVwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2ODQ0NTkxOCwiZXhwIjoyMDg0MDIxOTE4fQ.nzcPLjKY6i7yhQlakMLzSeOuqzP-bdAGSWU7OFXSB9A';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function runMigration() {
  console.log('Criando tabela contract_templates...');

  // Usar RPC para executar SQL raw
  const { data, error } = await supabase.rpc('exec_sql', {
    sql: `
      CREATE TABLE IF NOT EXISTS public.contract_templates (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        content TEXT NOT NULL,
        category VARCHAR(100),
        is_active BOOLEAN DEFAULT true,
        is_default BOOLEAN DEFAULT false,
        created_by UUID REFERENCES auth.users(id),
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `
  });

  if (error) {
    console.log('RPC exec_sql nao existe, tentando via fetch direto...');

    // Tentar criar via SQL Editor API
    const response = await fetch(`${supabaseUrl}/rest/v1/rpc/`, {
      method: 'POST',
      headers: {
        'apikey': supabaseServiceKey,
        'Authorization': `Bearer ${supabaseServiceKey}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('Nao foi possivel executar via RPC.');
    console.log('Por favor, execute o SQL manualmente no Supabase Dashboard.');
    console.log('SQL Editor: https://supabase.com/dashboard/project/hptcvqahamiurmawbmup/sql');
    return;
  }

  console.log('Tabela criada com sucesso!');
}

// Testar se a tabela já existe
async function checkTable() {
  const { data, error } = await supabase
    .from('contract_templates')
    .select('id')
    .limit(1);

  if (error && error.message.includes('Could not find')) {
    console.log('Tabela contract_templates NAO existe.');
    return false;
  }

  console.log('Tabela contract_templates ja existe!');
  return true;
}

async function main() {
  const exists = await checkTable();
  if (!exists) {
    console.log('\n========================================');
    console.log('INSTRUCOES PARA CRIAR A TABELA:');
    console.log('========================================\n');
    console.log('1. Acesse: https://supabase.com/dashboard/project/hptcvqahamiurmawbmup/sql');
    console.log('2. Cole e execute o SQL abaixo:\n');
    console.log(`
-- Criar tabela de templates de contratos
CREATE TABLE IF NOT EXISTS public.contract_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    content TEXT NOT NULL,
    category VARCHAR(100),
    is_active BOOLEAN DEFAULT true,
    is_default BOOLEAN DEFAULT false,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indices
CREATE INDEX IF NOT EXISTS idx_contract_templates_organization ON public.contract_templates(organization_id);
CREATE INDEX IF NOT EXISTS idx_contract_templates_is_active ON public.contract_templates(is_active);

-- RLS
ALTER TABLE public.contract_templates ENABLE ROW LEVEL SECURITY;

-- Politica para gerenciar templates
CREATE POLICY "Users can manage their organization templates"
ON public.contract_templates
FOR ALL
USING (
    organization_id IN (
        SELECT organization_id FROM public.organization_members
        WHERE user_id = auth.uid() AND is_active = true
    )
);
    `);
  }
}

main().catch(console.error);
