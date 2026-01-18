// ----------------------------------------------------------------------

export type ContractStatus = 'draft' | 'pending_signature' | 'active' | 'expired' | 'cancelled' | 'completed';

// =====================================================
// CONTRACT TEMPLATES
// =====================================================

export type ContractTemplate = {
  id: string;
  organization_id: string;
  name: string;
  description?: string;
  content: string;
  category?: string;
  is_active: boolean;
  is_default: boolean;
  created_by?: string;
  created_at: string;
  updated_at: string;
};

export type ContractTemplateInsert = Omit<ContractTemplate, 'id' | 'created_at' | 'updated_at' | 'organization_id'>;

export type ContractTemplateUpdate = Partial<ContractTemplateInsert>;

// =====================================================
// CONTRACT VARIABLES
// =====================================================

export type ContractVariableCategory = 'client' | 'company' | 'contract' | 'service' | 'payment' | 'date' | 'custom';

export type ContractVariable = {
  key: string;
  label: string;
  category: ContractVariableCategory;
  description?: string;
  example?: string;
};

// Variáveis disponíveis para uso nos templates
export const CONTRACT_VARIABLES: ContractVariable[] = [
  // Dados do Cliente/Empresa
  { key: '{{cliente.nome}}', label: 'Nome do Cliente', category: 'client', description: 'Nome completo ou razão social', example: 'João da Silva' },
  { key: '{{cliente.documento}}', label: 'CPF/CNPJ', category: 'client', description: 'Documento do cliente', example: '123.456.789-00' },
  { key: '{{cliente.email}}', label: 'Email', category: 'client', description: 'Email principal', example: 'cliente@email.com' },
  { key: '{{cliente.telefone}}', label: 'Telefone', category: 'client', description: 'Telefone principal', example: '(11) 99999-9999' },
  { key: '{{cliente.endereco}}', label: 'Endereço Completo', category: 'client', description: 'Endereço formatado', example: 'Rua das Flores, 123 - Centro' },
  { key: '{{cliente.cidade}}', label: 'Cidade', category: 'client', description: 'Cidade do cliente', example: 'São Paulo' },
  { key: '{{cliente.estado}}', label: 'Estado', category: 'client', description: 'Estado/UF', example: 'SP' },
  { key: '{{cliente.cep}}', label: 'CEP', category: 'client', description: 'Código postal', example: '01234-567' },

  // Dados da Empresa (sua empresa)
  { key: '{{empresa.nome}}', label: 'Nome da Empresa', category: 'company', description: 'Nome/razão social da sua empresa', example: 'Minha Empresa LTDA' },
  { key: '{{empresa.cnpj}}', label: 'CNPJ da Empresa', category: 'company', description: 'CNPJ da sua empresa', example: '12.345.678/0001-90' },
  { key: '{{empresa.endereco}}', label: 'Endereço da Empresa', category: 'company', description: 'Endereço da sua empresa', example: 'Av. Paulista, 1000' },
  { key: '{{empresa.email}}', label: 'Email da Empresa', category: 'company', description: 'Email comercial', example: 'contato@empresa.com' },
  { key: '{{empresa.telefone}}', label: 'Telefone da Empresa', category: 'company', description: 'Telefone comercial', example: '(11) 3000-0000' },

  // Dados do Contrato
  { key: '{{contrato.numero}}', label: 'Número do Contrato', category: 'contract', description: 'Número único do contrato', example: 'CT-2024-0001' },
  { key: '{{contrato.titulo}}', label: 'Título', category: 'contract', description: 'Título do contrato', example: 'Contrato de Prestação de Serviços' },
  { key: '{{contrato.objeto}}', label: 'Objeto', category: 'contract', description: 'Objeto/descrição do contrato', example: 'Desenvolvimento de software' },
  { key: '{{contrato.vigencia}}', label: 'Vigência', category: 'contract', description: 'Período de vigência', example: '12 meses' },

  // Serviços e Valores
  { key: '{{servico.descricao}}', label: 'Descrição do Serviço', category: 'service', description: 'Descrição detalhada', example: 'Consultoria em TI' },
  { key: '{{servico.quantidade}}', label: 'Quantidade', category: 'service', description: 'Quantidade de itens/horas', example: '40' },
  { key: '{{servico.valor_unitario}}', label: 'Valor Unitário', category: 'service', description: 'Preço por unidade', example: 'R$ 150,00' },

  // Valores e Pagamento
  { key: '{{valor.total}}', label: 'Valor Total', category: 'payment', description: 'Valor total do contrato', example: 'R$ 10.000,00' },
  { key: '{{valor.extenso}}', label: 'Valor por Extenso', category: 'payment', description: 'Valor escrito por extenso', example: 'dez mil reais' },
  { key: '{{valor.parcelas}}', label: 'Número de Parcelas', category: 'payment', description: 'Quantidade de parcelas', example: '3' },
  { key: '{{valor.parcela}}', label: 'Valor da Parcela', category: 'payment', description: 'Valor de cada parcela', example: 'R$ 3.333,33' },
  { key: '{{pagamento.forma}}', label: 'Forma de Pagamento', category: 'payment', description: 'Método de pagamento', example: 'Boleto Bancário' },
  { key: '{{pagamento.vencimento}}', label: 'Data de Vencimento', category: 'payment', description: 'Dia do vencimento', example: 'Todo dia 10' },

  // Datas
  { key: '{{data.atual}}', label: 'Data Atual', category: 'date', description: 'Data de hoje', example: '15 de Janeiro de 2024' },
  { key: '{{data.inicio}}', label: 'Data de Início', category: 'date', description: 'Início do contrato', example: '01/02/2024' },
  { key: '{{data.fim}}', label: 'Data de Término', category: 'date', description: 'Fim do contrato', example: '01/02/2025' },
  { key: '{{data.assinatura}}', label: 'Data de Assinatura', category: 'date', description: 'Data da assinatura', example: '15/01/2024' },
];

export const CONTRACT_VARIABLE_CATEGORIES = [
  { value: 'client', label: 'Cliente', icon: 'solar:user-rounded-bold' },
  { value: 'company', label: 'Empresa', icon: 'solar:home-2-outline' },
  { value: 'contract', label: 'Contrato', icon: 'solar:file-text-bold' },
  { value: 'service', label: 'Serviços', icon: 'solar:box-minimalistic-bold' },
  { value: 'payment', label: 'Pagamento', icon: 'solar:wad-of-money-bold' },
  { value: 'date', label: 'Datas', icon: 'solar:calendar-date-bold' },
] as const;

export const CONTRACT_TEMPLATE_CATEGORIES = [
  { value: 'prestacao_servicos', label: 'Prestação de Serviços' },
  { value: 'locacao', label: 'Locação' },
  { value: 'venda', label: 'Compra e Venda' },
  { value: 'parceria', label: 'Parceria' },
  { value: 'confidencialidade', label: 'Confidencialidade (NDA)' },
  { value: 'trabalho', label: 'Trabalho' },
  { value: 'outro', label: 'Outro' },
];

// =====================================================
// CONTRACTS
// =====================================================

export type Contract = {
  id: string;
  organization_id: string;
  company_id?: string;
  contact_id?: string;
  title: string;
  description?: string;
  status: ContractStatus;
  value: number;
  start_date?: string;
  end_date?: string;
  signed_at?: string;
  file_url?: string;
  terms?: string;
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

export type ContractInsert = Omit<Contract, 'id' | 'created_at' | 'updated_at' | 'organization_id' | 'company' | 'contact'>;

export type ContractUpdate = Partial<ContractInsert>;

export type ContractFilters = {
  search?: string;
  status?: ContractStatus;
  company_id?: string;
};

// ----------------------------------------------------------------------

export const CONTRACT_STATUS_OPTIONS = [
  { value: 'draft', label: 'Rascunho', color: 'default' as const },
  { value: 'pending_signature', label: 'Aguardando Assinatura', color: 'warning' as const },
  { value: 'active', label: 'Ativo', color: 'success' as const },
  { value: 'expired', label: 'Expirado', color: 'error' as const },
  { value: 'cancelled', label: 'Cancelado', color: 'default' as const },
  { value: 'completed', label: 'Concluido', color: 'info' as const },
];

export function getContractStatusConfig(status: ContractStatus) {
  return CONTRACT_STATUS_OPTIONS.find((option) => option.value === status) || CONTRACT_STATUS_OPTIONS[0];
}
