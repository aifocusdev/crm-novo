// ----------------------------------------------------------------------

export type ProposalStatus = 'draft' | 'sent' | 'viewed' | 'accepted' | 'rejected' | 'expired';

// =====================================================
// PROPOSAL TEMPLATES
// =====================================================

export type ProposalTemplate = {
  id: string;
  organization_id: string;
  name: string;
  description?: string;
  content: string;
  category?: string;
  default_items?: ProposalTemplateItem[];
  default_terms?: string;
  default_validity_days?: number;
  is_active: boolean;
  is_default: boolean;
  created_by?: string;
  created_at: string;
  updated_at: string;
};

export type ProposalTemplateItem = {
  description: string;
  quantity: number;
  unit_price: number;
};

export type ProposalTemplateInsert = Omit<ProposalTemplate, 'id' | 'created_at' | 'updated_at' | 'organization_id'>;

export type ProposalTemplateUpdate = Partial<ProposalTemplateInsert>;

// =====================================================
// PROPOSAL VARIABLES
// =====================================================

export type ProposalVariableCategory = 'client' | 'company' | 'proposal' | 'items' | 'payment' | 'date' | 'custom';

export type ProposalVariable = {
  key: string;
  label: string;
  category: ProposalVariableCategory;
  description?: string;
  example?: string;
};

// Variáveis disponíveis para uso nos templates de propostas
export const PROPOSAL_VARIABLES: ProposalVariable[] = [
  // Dados do Cliente/Empresa
  { key: '{{cliente.nome}}', label: 'Nome do Cliente', category: 'client', description: 'Nome completo ou razão social', example: 'João da Silva' },
  { key: '{{cliente.documento}}', label: 'CPF/CNPJ', category: 'client', description: 'Documento do cliente', example: '123.456.789-00' },
  { key: '{{cliente.email}}', label: 'Email', category: 'client', description: 'Email principal', example: 'cliente@email.com' },
  { key: '{{cliente.telefone}}', label: 'Telefone', category: 'client', description: 'Telefone principal', example: '(11) 99999-9999' },
  { key: '{{cliente.endereco}}', label: 'Endereço Completo', category: 'client', description: 'Endereço formatado', example: 'Rua das Flores, 123 - Centro' },
  { key: '{{cliente.cidade}}', label: 'Cidade', category: 'client', description: 'Cidade do cliente', example: 'São Paulo' },
  { key: '{{cliente.estado}}', label: 'Estado', category: 'client', description: 'Estado/UF', example: 'SP' },
  { key: '{{cliente.contato}}', label: 'Contato Principal', category: 'client', description: 'Nome do contato', example: 'Maria Souza' },

  // Dados da Empresa (sua empresa)
  { key: '{{empresa.nome}}', label: 'Nome da Empresa', category: 'company', description: 'Nome/razão social da sua empresa', example: 'Minha Empresa LTDA' },
  { key: '{{empresa.cnpj}}', label: 'CNPJ da Empresa', category: 'company', description: 'CNPJ da sua empresa', example: '12.345.678/0001-90' },
  { key: '{{empresa.endereco}}', label: 'Endereço da Empresa', category: 'company', description: 'Endereço da sua empresa', example: 'Av. Paulista, 1000' },
  { key: '{{empresa.email}}', label: 'Email da Empresa', category: 'company', description: 'Email comercial', example: 'contato@empresa.com' },
  { key: '{{empresa.telefone}}', label: 'Telefone da Empresa', category: 'company', description: 'Telefone comercial', example: '(11) 3000-0000' },

  // Dados da Proposta
  { key: '{{proposta.numero}}', label: 'Número da Proposta', category: 'proposal', description: 'Número único da proposta', example: 'PP-2024-0001' },
  { key: '{{proposta.titulo}}', label: 'Título', category: 'proposal', description: 'Título da proposta', example: 'Proposta de Desenvolvimento de Sistema' },
  { key: '{{proposta.descricao}}', label: 'Descrição', category: 'proposal', description: 'Descrição/escopo do projeto', example: 'Desenvolvimento de aplicativo mobile' },

  // Itens e Valores
  { key: '{{itens.tabela}}', label: 'Tabela de Itens', category: 'items', description: 'Lista formatada de itens', example: '[Tabela com itens]' },
  { key: '{{itens.quantidade_total}}', label: 'Quantidade Total', category: 'items', description: 'Soma das quantidades', example: '10' },

  // Valores e Pagamento
  { key: '{{valor.subtotal}}', label: 'Subtotal', category: 'payment', description: 'Soma dos itens', example: 'R$ 10.000,00' },
  { key: '{{valor.desconto}}', label: 'Desconto', category: 'payment', description: 'Valor do desconto', example: 'R$ 500,00' },
  { key: '{{valor.impostos}}', label: 'Impostos', category: 'payment', description: 'Valor dos impostos', example: 'R$ 950,00' },
  { key: '{{valor.total}}', label: 'Valor Total', category: 'payment', description: 'Valor total da proposta', example: 'R$ 10.450,00' },
  { key: '{{valor.extenso}}', label: 'Valor por Extenso', category: 'payment', description: 'Valor escrito por extenso', example: 'dez mil quatrocentos e cinquenta reais' },
  { key: '{{pagamento.condicoes}}', label: 'Condições de Pagamento', category: 'payment', description: 'Forma de pagamento', example: '50% entrada + 50% na entrega' },

  // Datas
  { key: '{{data.atual}}', label: 'Data Atual', category: 'date', description: 'Data de hoje', example: '15 de Janeiro de 2024' },
  { key: '{{data.emissao}}', label: 'Data de Emissão', category: 'date', description: 'Data de emissão da proposta', example: '15/01/2024' },
  { key: '{{data.validade}}', label: 'Data de Validade', category: 'date', description: 'Data limite para aceite', example: '15/02/2024' },
  { key: '{{validade.dias}}', label: 'Dias de Validade', category: 'date', description: 'Número de dias para validade', example: '30 dias' },
];

export const PROPOSAL_VARIABLE_CATEGORIES = [
  { value: 'client', label: 'Cliente', icon: 'solar:user-rounded-bold' },
  { value: 'company', label: 'Empresa', icon: 'solar:home-2-outline' },
  { value: 'proposal', label: 'Proposta', icon: 'solar:file-text-bold' },
  { value: 'items', label: 'Itens', icon: 'solar:box-minimalistic-bold' },
  { value: 'payment', label: 'Valores', icon: 'solar:wad-of-money-bold' },
  { value: 'date', label: 'Datas', icon: 'solar:calendar-date-bold' },
] as const;

export const PROPOSAL_TEMPLATE_CATEGORIES = [
  { value: 'software', label: 'Desenvolvimento de Software' },
  { value: 'consultoria', label: 'Consultoria' },
  { value: 'marketing', label: 'Marketing Digital' },
  { value: 'design', label: 'Design' },
  { value: 'infraestrutura', label: 'Infraestrutura/TI' },
  { value: 'servicos', label: 'Prestação de Serviços' },
  { value: 'produtos', label: 'Venda de Produtos' },
  { value: 'outro', label: 'Outro' },
];

// =====================================================
// PROPOSALS
// =====================================================

export type ProposalItem = {
  id: string;
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
};

export type Proposal = {
  id: string;
  organization_id: string;
  company_id?: string;
  contact_id?: string;
  title: string;
  description?: string;
  status: ProposalStatus;
  items: ProposalItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  valid_until?: string;
  sent_at?: string;
  viewed_at?: string;
  accepted_at?: string;
  rejected_at?: string;
  notes?: string;
  metadata?: Record<string, any>;
  created_at: string;
  updated_at: string;
  // Relations
  company?: {
    id: string;
    name: string;
  };
  contact?: {
    id: string;
    name: string;
  };
};

export type ProposalInsert = Omit<Proposal, 'id' | 'created_at' | 'updated_at' | 'organization_id' | 'company' | 'contact'>;

export type ProposalUpdate = Partial<ProposalInsert>;

export type ProposalFilters = {
  search?: string;
  status?: ProposalStatus;
  company_id?: string;
};

// ----------------------------------------------------------------------

export const PROPOSAL_STATUS_OPTIONS = [
  { value: 'draft', label: 'Rascunho', color: 'default' as const },
  { value: 'sent', label: 'Enviada', color: 'info' as const },
  { value: 'viewed', label: 'Visualizada', color: 'warning' as const },
  { value: 'accepted', label: 'Aceita', color: 'success' as const },
  { value: 'rejected', label: 'Rejeitada', color: 'error' as const },
  { value: 'expired', label: 'Expirada', color: 'default' as const },
];

export function getProposalStatusConfig(status: ProposalStatus) {
  return PROPOSAL_STATUS_OPTIONS.find((option) => option.value === status) || PROPOSAL_STATUS_OPTIONS[0];
}
