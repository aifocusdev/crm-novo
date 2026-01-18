import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// =====================================================
// SEED DATA
// =====================================================

export async function POST(request: Request) {
  try {
    const { organizationId } = await request.json();

    if (!organizationId) {
      return NextResponse.json({ error: 'organizationId é obrigatório' }, { status: 400 });
    }

    const results: Record<string, any> = {};

    // 1. Criar empresas de exemplo
    const companies = [
      {
        organization_id: organizationId,
        name: 'Tech Solutions Ltda',
        email: 'contato@techsolutions.com.br',
        phone: '(11) 3456-7890',
        document: '12.345.678/0001-90',
        website: 'https://techsolutions.com.br',
        industry: 'Tecnologia',
        status: 'customer',
        notes: 'Cliente desde 2023',
      },
      {
        organization_id: organizationId,
        name: 'Inovação Digital SA',
        email: 'comercial@inovacaodigital.com',
        phone: '(11) 2345-6789',
        document: '98.765.432/0001-10',
        website: 'https://inovacaodigital.com',
        industry: 'Software',
        status: 'prospect',
        notes: 'Em negociação',
      },
      {
        organization_id: organizationId,
        name: 'Consultoria Empresarial ABC',
        email: 'atendimento@consultoriaabc.com.br',
        phone: '(21) 3456-7890',
        document: '11.222.333/0001-44',
        website: 'https://consultoriaabc.com.br',
        industry: 'Consultoria',
        status: 'lead',
        notes: 'Lead qualificado do evento X',
      },
      {
        organization_id: organizationId,
        name: 'Indústria Nacional Ltda',
        email: 'compras@industrianacional.com',
        phone: '(31) 4567-8901',
        document: '44.555.666/0001-77',
        industry: 'Indústria',
        status: 'customer',
        notes: 'Grande conta',
      },
      {
        organization_id: organizationId,
        name: 'Startup XYZ',
        email: 'hello@startupxyz.io',
        phone: '(11) 9 8765-4321',
        document: '55.666.777/0001-88',
        website: 'https://startupxyz.io',
        industry: 'Tecnologia',
        status: 'prospect',
      },
    ];

    const { data: createdCompanies, error: companiesError } = await supabase
      .from('crm_companies')
      .upsert(companies, { onConflict: 'document' })
      .select();

    results.companies = { created: createdCompanies?.length || 0, error: companiesError?.message };

    // 2. Criar contatos de exemplo
    if (createdCompanies && createdCompanies.length > 0) {
      const contacts = [
        {
          organization_id: organizationId,
          first_name: 'João',
          last_name: 'Silva',
          email: 'joao.silva@techsolutions.com.br',
          phone: '(11) 9 8888-7777',
          position: 'Diretor de TI',
          company_id: createdCompanies[0].id,
          is_decision_maker: true,
        },
        {
          organization_id: organizationId,
          first_name: 'Maria',
          last_name: 'Santos',
          email: 'maria.santos@inovacaodigital.com',
          phone: '(11) 9 7777-6666',
          position: 'Gerente de Projetos',
          company_id: createdCompanies[1].id,
          is_decision_maker: true,
        },
        {
          organization_id: organizationId,
          first_name: 'Pedro',
          last_name: 'Oliveira',
          email: 'pedro@consultoriaabc.com.br',
          phone: '(21) 9 6666-5555',
          position: 'CEO',
          company_id: createdCompanies[2].id,
          is_decision_maker: true,
        },
        {
          organization_id: organizationId,
          first_name: 'Ana',
          last_name: 'Costa',
          email: 'ana.costa@industrianacional.com',
          phone: '(31) 9 5555-4444',
          position: 'Compradora',
          company_id: createdCompanies[3].id,
          is_decision_maker: false,
        },
        {
          organization_id: organizationId,
          first_name: 'Lucas',
          last_name: 'Ferreira',
          email: 'lucas@startupxyz.io',
          phone: '(11) 9 4444-3333',
          position: 'Co-founder',
          company_id: createdCompanies[4].id,
          is_decision_maker: true,
        },
      ];

      const { data: createdContacts, error: contactsError } = await supabase
        .from('crm_contacts')
        .upsert(contacts, { onConflict: 'email' })
        .select();

      results.contacts = { created: createdContacts?.length || 0, error: contactsError?.message };

      // 3. Criar tarefas de exemplo
      const tasks = [
        {
          organization_id: organizationId,
          title: 'Ligar para Tech Solutions sobre renovação',
          description: 'Verificar interesse em renovar contrato anual',
          status: 'todo',
          priority: 'high',
          due_date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
          company_id: createdCompanies[0].id,
          tags: ['follow-up', 'renovação'],
        },
        {
          organization_id: organizationId,
          title: 'Enviar proposta para Inovação Digital',
          description: 'Preparar e enviar proposta comercial',
          status: 'in_progress',
          priority: 'urgent',
          due_date: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
          company_id: createdCompanies[1].id,
          tags: ['proposta', 'urgente'],
        },
        {
          organization_id: organizationId,
          title: 'Agendar reunião com Consultoria ABC',
          description: 'Marcar apresentação do produto',
          status: 'todo',
          priority: 'medium',
          due_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
          company_id: createdCompanies[2].id,
          tags: ['reunião'],
        },
        {
          organization_id: organizationId,
          title: 'Revisar contrato Indústria Nacional',
          description: 'Verificar cláusulas do contrato antes do vencimento',
          status: 'review',
          priority: 'high',
          due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          company_id: createdCompanies[3].id,
          tags: ['contrato', 'revisão'],
        },
        {
          organization_id: organizationId,
          title: 'Qualificar lead Startup XYZ',
          description: 'Entender necessidades e orçamento disponível',
          status: 'done',
          priority: 'low',
          completed_at: new Date().toISOString(),
          company_id: createdCompanies[4].id,
          tags: ['qualificação'],
        },
      ];

      const { data: createdTasks, error: tasksError } = await supabase
        .from('tasks')
        .insert(tasks)
        .select();

      results.tasks = { created: createdTasks?.length || 0, error: tasksError?.message };

      // 4. Criar propostas de exemplo
      const proposals = [
        {
          organization_id: organizationId,
          proposal_number: `PP-${new Date().getFullYear()}-0001`,
          title: 'Proposta de Desenvolvimento de Software',
          company_id: createdCompanies[1].id,
          contact_id: createdContacts?.[1]?.id,
          items: [
            { description: 'Desenvolvimento de Sistema Web', quantity: 1, unit_price: 50000, total: 50000 },
            { description: 'Integração com APIs', quantity: 1, unit_price: 15000, total: 15000 },
            { description: 'Treinamento', quantity: 8, unit_price: 500, total: 4000 },
          ],
          subtotal: 69000,
          discount: 5000,
          tax: 0,
          total: 64000,
          status: 'sent',
          issue_date: new Date().toISOString().split('T')[0],
          expiry_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          terms: 'Condições de pagamento: 50% na assinatura e 50% na entrega.',
        },
        {
          organization_id: organizationId,
          proposal_number: `PP-${new Date().getFullYear()}-0002`,
          title: 'Proposta de Consultoria',
          company_id: createdCompanies[2].id,
          contact_id: createdContacts?.[2]?.id,
          items: [
            { description: 'Consultoria Mensal', quantity: 6, unit_price: 8000, total: 48000 },
          ],
          subtotal: 48000,
          discount: 0,
          tax: 0,
          total: 48000,
          status: 'draft',
          issue_date: new Date().toISOString().split('T')[0],
          expiry_date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        },
      ];

      const { data: createdProposals, error: proposalsError } = await supabase
        .from('proposals')
        .insert(proposals)
        .select();

      results.proposals = { created: createdProposals?.length || 0, error: proposalsError?.message };

      // 5. Criar contratos de exemplo
      const contracts = [
        {
          organization_id: organizationId,
          contract_number: `CT-${new Date().getFullYear()}-0001`,
          title: 'Contrato de Suporte Técnico',
          company_id: createdCompanies[0].id,
          contact_id: createdContacts?.[0]?.id,
          contract_value: 36000,
          status: 'active',
          start_date: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          end_date: new Date(Date.now() + 305 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          is_renewable: true,
          renewal_reminder_days: 30,
          terms: 'Suporte técnico 8x5, tempo de resposta de 4 horas.',
        },
        {
          organization_id: organizationId,
          contract_number: `CT-${new Date().getFullYear()}-0002`,
          title: 'Contrato de Licença de Software',
          company_id: createdCompanies[3].id,
          contact_id: createdContacts?.[3]?.id,
          contract_value: 120000,
          status: 'active',
          start_date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          end_date: new Date(Date.now() + 335 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          is_renewable: true,
          renewal_reminder_days: 60,
          terms: 'Licença anual com suporte premium incluído.',
        },
      ];

      const { data: createdContracts, error: contractsError } = await supabase
        .from('contracts')
        .insert(contracts)
        .select();

      results.contracts = { created: createdContracts?.length || 0, error: contractsError?.message };

      // 6. Criar categorias financeiras de exemplo
      const categories = [
        { organization_id: organizationId, name: 'Vendas', type: 'income', color: '#22c55e', icon: 'mdi:currency-usd' },
        { organization_id: organizationId, name: 'Serviços', type: 'income', color: '#3b82f6', icon: 'mdi:briefcase' },
        { organization_id: organizationId, name: 'Licenças', type: 'income', color: '#8b5cf6', icon: 'mdi:key' },
        { organization_id: organizationId, name: 'Salários', type: 'expense', color: '#ef4444', icon: 'mdi:account-group' },
        { organization_id: organizationId, name: 'Infraestrutura', type: 'expense', color: '#f97316', icon: 'mdi:server' },
        { organization_id: organizationId, name: 'Marketing', type: 'expense', color: '#ec4899', icon: 'mdi:bullhorn' },
        { organization_id: organizationId, name: 'Impostos', type: 'expense', color: '#6b7280', icon: 'mdi:bank' },
      ];

      const { data: createdCategories, error: categoriesError } = await supabase
        .from('financial_categories')
        .upsert(categories, { onConflict: 'organization_id,name' })
        .select();

      results.categories = { created: createdCategories?.length || 0, error: categoriesError?.message };

      // 7. Criar contas bancárias de exemplo
      const accounts = [
        {
          organization_id: organizationId,
          name: 'Conta Principal - Banco XYZ',
          type: 'checking',
          initial_balance: 50000,
          current_balance: 75000,
          currency: 'BRL',
          is_active: true,
        },
        {
          organization_id: organizationId,
          name: 'Conta Poupança',
          type: 'savings',
          initial_balance: 100000,
          current_balance: 105000,
          currency: 'BRL',
          is_active: true,
        },
        {
          organization_id: organizationId,
          name: 'Cartão de Crédito Corporativo',
          type: 'credit_card',
          initial_balance: 0,
          current_balance: -5000,
          currency: 'BRL',
          is_active: true,
        },
      ];

      const { data: createdAccounts, error: accountsError } = await supabase
        .from('financial_accounts')
        .insert(accounts)
        .select();

      results.accounts = { created: createdAccounts?.length || 0, error: accountsError?.message };
    }

    return NextResponse.json({
      success: true,
      message: 'Seed data criado com sucesso',
      results,
    });
  } catch (error: any) {
    console.error('Erro ao criar seed data:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Use POST com { "organizationId": "uuid" } para criar seed data',
  });
}
