-- =====================================================
-- SEED DATA - AI FOCUS COMPANY CRM
-- Dados de exemplo para testes
-- =====================================================

-- IMPORTANTE: Execute esta migration apenas em ambiente de desenvolvimento!

-- =====================================================
-- 1. CRIAR ORGANIZAÇÃO DE TESTE
-- =====================================================

INSERT INTO organizations (id, name, slug, plan, is_active)
VALUES
  ('00000000-0000-0000-0000-000000000001', 'AI Focus Company', 'ai-focus', 'professional', true)
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- 2. CRIAR USUÁRIO DE TESTE (você precisará fazer login no Supabase)
-- =====================================================

-- Nota: O usuário será criado via Supabase Auth
-- Depois de criar, adicione-o como membro:
-- INSERT INTO organization_members (organization_id, user_id, role)
-- VALUES ('00000000-0000-0000-0000-000000000001', 'SEU_USER_ID', 'owner');

-- =====================================================
-- 3. SEED - EMPRESAS/CLIENTES
-- =====================================================

INSERT INTO crm_companies (
  organization_id,
  name,
  legal_name,
  document,
  document_type,
  email,
  phone,
  website,
  industry,
  status,
  address_street,
  address_city,
  address_state,
  address_zipcode,
  tags,
  notes
) VALUES
  (
    '00000000-0000-0000-0000-000000000001',
    'Tech Innovations Ltda',
    'Tech Innovations Tecnologia Ltda',
    '12.345.678/0001-90',
    'cnpj',
    'contato@techinnovations.com.br',
    '(11) 98765-4321',
    'https://techinnovations.com.br',
    'Tecnologia',
    'customer',
    'Av. Paulista, 1000',
    'São Paulo',
    'SP',
    '01310-100',
    ARRAY['tecnologia', 'software', 'cliente-premium'],
    'Cliente desde 2023. Contrato anual de R$ 50.000'
  ),
  (
    '00000000-0000-0000-0000-000000000001',
    'Comercial Silva & Cia',
    'Comercial Silva & Cia Ltda',
    '98.765.432/0001-10',
    'cnpj',
    'comercial@silvaecia.com.br',
    '(21) 3333-4444',
    'https://silvaecia.com.br',
    'Comércio',
    'prospect',
    'Rua das Flores, 500',
    'Rio de Janeiro',
    'RJ',
    '20040-000',
    ARRAY['comercio', 'varejo'],
    'Em negociação. Interesse em sistema completo.'
  ),
  (
    '00000000-0000-0000-0000-000000000001',
    'Startup XYZ',
    'XYZ Tecnologia e Inovação Ltda',
    '11.222.333/0001-44',
    'cnpj',
    'hello@startupxyz.com',
    '(11) 99999-8888',
    'https://startupxyz.com',
    'Tecnologia',
    'lead',
    'Av. Faria Lima, 3000',
    'São Paulo',
    'SP',
    '01452-000',
    ARRAY['startup', 'tecnologia', 'saas'],
    'Primeiro contato realizado. Aguardando retorno.'
  ),
  (
    '00000000-0000-0000-0000-000000000001',
    'Consultoria ABC',
    'ABC Consultoria Empresarial Ltda',
    '55.666.777/0001-88',
    'cnpj',
    'contato@consultoriaabc.com.br',
    '(41) 3200-5000',
    'https://consultoriaabc.com.br',
    'Consultoria',
    'customer',
    'Rua XV de Novembro, 800',
    'Curitiba',
    'PR',
    '80020-310',
    ARRAY['consultoria', 'b2b'],
    'Cliente recorrente. Pagamento em dia.'
  ),
  (
    '00000000-0000-0000-0000-000000000001',
    'Indústria Metal Brasil',
    'Metal Brasil Indústria e Comércio S.A.',
    '22.333.444/0001-99',
    'cnpj',
    'vendas@metalbrasil.com.br',
    '(48) 3333-2222',
    'https://metalbrasil.com.br',
    'Indústria',
    'prospect',
    'Rod. BR-101, Km 200',
    'Joinville',
    'SC',
    '89200-000',
    ARRAY['industria', 'metalurgica'],
    'Grande empresa. Potencial de contrato de R$ 200k'
  )
ON CONFLICT DO NOTHING;

-- =====================================================
-- 4. SEED - CONTATOS
-- =====================================================

INSERT INTO crm_contacts (
  organization_id,
  company_id,
  first_name,
  last_name,
  email,
  phone,
  mobile,
  whatsapp,
  job_title,
  department,
  is_decision_maker,
  linkedin_url,
  status,
  tags
)
SELECT
  '00000000-0000-0000-0000-000000000001',
  c.id,
  'João',
  'Silva',
  'joao.silva@techinnovations.com.br',
  '(11) 98765-4321',
  '(11) 98765-4321',
  '5511987654321',
  'CEO',
  'Diretoria',
  true,
  'https://linkedin.com/in/joaosilva',
  'active',
  ARRAY['tomador-decisao', 'c-level']
FROM crm_companies c WHERE c.name = 'Tech Innovations Ltda' LIMIT 1
ON CONFLICT DO NOTHING;

INSERT INTO crm_contacts (
  organization_id,
  company_id,
  first_name,
  last_name,
  email,
  phone,
  mobile,
  job_title,
  department,
  is_decision_maker,
  status,
  tags
)
SELECT
  '00000000-0000-0000-0000-000000000001',
  c.id,
  'Maria',
  'Santos',
  'maria.santos@techinnovations.com.br',
  '(11) 98765-4322',
  '(11) 98765-4322',
  'CTO',
  'Tecnologia',
  true,
  'active',
  ARRAY['tomador-decisao', 'tecnico']
FROM crm_companies c WHERE c.name = 'Tech Innovations Ltda' LIMIT 1
ON CONFLICT DO NOTHING;

INSERT INTO crm_contacts (
  organization_id,
  company_id,
  first_name,
  last_name,
  email,
  phone,
  mobile,
  whatsapp,
  job_title,
  department,
  is_decision_maker,
  status
)
SELECT
  '00000000-0000-0000-0000-000000000001',
  c.id,
  'Carlos',
  'Oliveira',
  'carlos@silvaecia.com.br',
  '(21) 3333-4444',
  '(21) 99999-1111',
  '5521999991111',
  'Diretor Comercial',
  'Comercial',
  true,
  'active'
FROM crm_companies c WHERE c.name = 'Comercial Silva & Cia' LIMIT 1
ON CONFLICT DO NOTHING;

INSERT INTO crm_contacts (
  organization_id,
  company_id,
  first_name,
  last_name,
  email,
  phone,
  mobile,
  whatsapp,
  job_title,
  department,
  is_decision_maker,
  status,
  tags
)
SELECT
  '00000000-0000-0000-0000-000000000001',
  c.id,
  'Ana',
  'Costa',
  'ana@startupxyz.com',
  '(11) 99999-8888',
  '(11) 99999-8888',
  '5511999998888',
  'Founder & CEO',
  'Diretoria',
  true,
  'active',
  ARRAY['founder', 'startup']
FROM crm_companies c WHERE c.name = 'Startup XYZ' LIMIT 1
ON CONFLICT DO NOTHING;

-- =====================================================
-- 5. SEED - PIPELINES KANBAN
-- =====================================================

INSERT INTO kanban_pipelines (
  organization_id,
  name,
  description,
  type,
  color,
  is_active,
  position
) VALUES
  (
    '00000000-0000-0000-0000-000000000001',
    'Funil de Vendas',
    'Pipeline principal de vendas B2B',
    'sales',
    '#1976d2',
    true,
    1
  ),
  (
    '00000000-0000-0000-0000-000000000001',
    'Suporte ao Cliente',
    'Atendimento e suporte',
    'support',
    '#f44336',
    true,
    2
  )
ON CONFLICT DO NOTHING;

-- =====================================================
-- 6. SEED - COLUNAS DO KANBAN
-- =====================================================

INSERT INTO kanban_columns (pipeline_id, name, color, position, is_final_stage)
SELECT p.id, 'Novo Lead', '#9e9e9e', 1, false
FROM kanban_pipelines p WHERE p.name = 'Funil de Vendas' LIMIT 1
ON CONFLICT DO NOTHING;

INSERT INTO kanban_columns (pipeline_id, name, color, position, is_final_stage)
SELECT p.id, 'Qualificação', '#2196f3', 2, false
FROM kanban_pipelines p WHERE p.name = 'Funil de Vendas' LIMIT 1
ON CONFLICT DO NOTHING;

INSERT INTO kanban_columns (pipeline_id, name, color, position, is_final_stage)
SELECT p.id, 'Proposta Enviada', '#ff9800', 3, false
FROM kanban_pipelines p WHERE p.name = 'Funil de Vendas' LIMIT 1
ON CONFLICT DO NOTHING;

INSERT INTO kanban_columns (pipeline_id, name, color, position, is_final_stage)
SELECT p.id, 'Negociação', '#9c27b0', 4, false
FROM kanban_pipelines p WHERE p.name = 'Funil de Vendas' LIMIT 1
ON CONFLICT DO NOTHING;

INSERT INTO kanban_columns (pipeline_id, name, color, position, is_final_stage)
SELECT p.id, 'Fechado - Ganho', '#4caf50', 5, true
FROM kanban_pipelines p WHERE p.name = 'Funil de Vendas' LIMIT 1
ON CONFLICT DO NOTHING;

INSERT INTO kanban_columns (pipeline_id, name, color, position, is_final_stage)
SELECT p.id, 'Fechado - Perdido', '#f44336', 6, true
FROM kanban_pipelines p WHERE p.name = 'Funil de Vendas' LIMIT 1
ON CONFLICT DO NOTHING;

-- =====================================================
-- 7. SEED - CATEGORIAS FINANCEIRAS
-- =====================================================

INSERT INTO financial_categories (organization_id, name, type, color, is_active) VALUES
  ('00000000-0000-0000-0000-000000000001', 'Vendas de Serviços', 'income', '#4caf50', true),
  ('00000000-0000-0000-0000-000000000001', 'Vendas de Produtos', 'income', '#8bc34a', true),
  ('00000000-0000-0000-0000-000000000001', 'Recorrência/Assinaturas', 'income', '#66bb6a', true),
  ('00000000-0000-0000-0000-000000000001', 'Salários', 'expense', '#f44336', true),
  ('00000000-0000-0000-0000-000000000001', 'Marketing', 'expense', '#ff9800', true),
  ('00000000-0000-0000-0000-000000000001', 'Infraestrutura/TI', 'expense', '#2196f3', true),
  ('00000000-0000-0000-0000-000000000001', 'Escritório', 'expense', '#9c27b0', true),
  ('00000000-0000-0000-0000-000000000001', 'Impostos', 'expense', '#607d8b', true)
ON CONFLICT DO NOTHING;

-- =====================================================
-- 8. SEED - CONTAS BANCÁRIAS
-- =====================================================

INSERT INTO financial_accounts (
  organization_id,
  name,
  type,
  bank_name,
  initial_balance,
  current_balance,
  is_active
) VALUES
  (
    '00000000-0000-0000-0000-000000000001',
    'Conta Corrente Principal',
    'checking',
    'Banco do Brasil',
    50000.00,
    50000.00,
    true
  ),
  (
    '00000000-0000-0000-0000-000000000001',
    'Conta Poupança',
    'savings',
    'Banco do Brasil',
    100000.00,
    100000.00,
    true
  ),
  (
    '00000000-0000-0000-0000-000000000001',
    'Cartão Corporativo',
    'credit_card',
    'Nubank',
    0.00,
    0.00,
    true
  )
ON CONFLICT DO NOTHING;

-- =====================================================
-- COMENTÁRIOS
-- =====================================================

COMMENT ON TABLE organizations IS 'Dados de seed criados para ambiente de desenvolvimento';
