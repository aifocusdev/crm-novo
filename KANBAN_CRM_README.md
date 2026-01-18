# Módulo Kanban CRM - Documentação Completa

## Visão Geral

O módulo Kanban CRM é um sistema completo de gerenciamento de pipelines (funis) integrado ao Supabase, desenvolvido especificamente para o CRM da AI Focus Company. Ele permite criar múltiplos pipelines customizados para diferentes processos (vendas, suporte, recrutamento, etc.) com suporte a drag-and-drop, atualização em tempo real e integração completa com empresas e contatos do CRM.

## Estrutura do Banco de Dados

### Tabelas Principais

#### 1. kanban_pipelines
Armazena os pipelines (funis) do sistema.

```sql
- id: UUID (PK)
- organization_id: UUID (FK organizations)
- name: VARCHAR(100) - Nome do pipeline
- description: TEXT - Descrição
- type: VARCHAR(50) - Tipo: 'sales', 'support', 'recruitment', 'custom'
- color: VARCHAR(7) - Cor em hexadecimal
- icon: VARCHAR(50) - Nome do ícone
- is_active: BOOLEAN - Se o pipeline está ativo
- position: INTEGER - Ordem de exibição
- created_at: TIMESTAMP
- updated_at: TIMESTAMP
```

#### 2. kanban_columns
Armazena os estágios/colunas de cada pipeline.

```sql
- id: UUID (PK)
- pipeline_id: UUID (FK kanban_pipelines)
- name: VARCHAR(100) - Nome do estágio
- color: VARCHAR(7) - Cor em hexadecimal
- position: INTEGER - Ordem na sequência
- is_final_stage: BOOLEAN - Se é estágio final (ganho/perdido)
- automation_rules: JSONB - Regras de automação
- created_at: TIMESTAMP
```

#### 3. kanban_cards
Armazena os cards/oportunidades em cada estágio.

```sql
- id: UUID (PK)
- organization_id: UUID (FK organizations)
- pipeline_id: UUID (FK kanban_pipelines)
- column_id: UUID (FK kanban_columns)
- title: VARCHAR(255) - Título do card
- description: TEXT - Descrição detalhada
- value: DECIMAL(15,2) - Valor monetário
- priority: VARCHAR(20) - 'low', 'medium', 'high', 'urgent'
- position: INTEGER - Ordem no estágio
- company_id: UUID (FK crm_companies)
- contact_id: UUID (FK crm_contacts)
- owner_id: UUID (FK auth.users)
- assigned_to: UUID[] - Array de usuários atribuídos
- due_date: TIMESTAMP - Data de vencimento
- completed_at: TIMESTAMP - Data de conclusão
- is_archived: BOOLEAN - Se está arquivado
- tags: TEXT[] - Array de tags
- custom_fields: JSONB - Campos customizados
- attachments: JSONB - Anexos
- created_at: TIMESTAMP
- updated_at: TIMESTAMP
- created_by: UUID (FK auth.users)
```

## Estrutura de Arquivos

```
src/
├── types/
│   └── kanban-crm.ts                    # Tipos TypeScript do módulo
├── services/
│   └── kanban/
│       ├── pipelines.ts                 # API de pipelines
│       ├── columns.ts                   # API de colunas/estágios
│       ├── cards.ts                     # API de cards
│       └── index.ts                     # Barrel export
└── sections/
    └── kanban/
        └── crm-kanban/
            ├── crm-kanban-view.tsx          # Componente principal do board
            ├── crm-kanban-column.tsx        # Componente de coluna
            ├── crm-kanban-card.tsx          # Componente de card
            ├── crm-kanban-card-modal.tsx    # Modal de criar/editar card
            ├── crm-kanban-pipeline-modal.tsx # Modal de criar/editar pipeline
            ├── crm-kanban-stage-modal.tsx   # Modal de criar/editar estágio
            └── index.ts                     # Barrel export
```

## Funcionalidades Implementadas

### 1. Gerenciamento de Pipelines

#### Criar Pipeline
```typescript
import { pipelinesApi } from 'src/services/kanban';

const pipeline = await pipelinesApi.create({
  organization_id: 'org-id',
  name: 'Funil de Vendas',
  description: 'Pipeline para processo de vendas',
  type: 'sales',
  color: '#4CAF50',
  icon: 'solar:dollar-bold',
  is_active: true,
});
```

#### Criar Pipeline com Template
```typescript
import { pipelinesApi, PIPELINE_TEMPLATES } from 'src/services/kanban';

const pipeline = await pipelinesApi.createFromTemplate(
  PIPELINE_TEMPLATES.sales,
  'org-id'
);
```

#### Templates Disponíveis
- **sales**: Funil de Vendas (7 estágios)
- **support**: Suporte (5 estágios)
- **recruitment**: Recrutamento (7 estágios)

### 2. Gerenciamento de Estágios/Colunas

#### Criar Estágio
```typescript
import { columnsApi } from 'src/services/kanban';

const column = await columnsApi.create({
  pipeline_id: 'pipeline-id',
  name: 'Qualificação',
  color: '#2196F3',
  position: 2,
  is_final_stage: false,
});
```

#### Reordenar Estágios
```typescript
await columnsApi.reorder('pipeline-id', [
  'column-id-1',
  'column-id-2',
  'column-id-3',
]);
```

### 3. Gerenciamento de Cards

#### Criar Card
```typescript
import { cardsApi } from 'src/services/kanban';

const card = await cardsApi.create({
  organization_id: 'org-id',
  pipeline_id: 'pipeline-id',
  column_id: 'column-id',
  title: 'Proposta para Empresa XYZ',
  description: 'Reunião agendada para apresentação',
  company_id: 'company-id',
  value: 50000,
  priority: 'high',
  due_date: '2026-02-01',
  tags: ['Quente', 'Follow-up'],
  position: 0,
  is_archived: false,
});
```

#### Filtrar Cards
```typescript
const cards = await cardsApi.list({
  pipeline_id: 'pipeline-id',
  priority: 'urgent',
  tags: ['Quente'],
  search: 'Empresa XYZ',
  due_date_from: '2026-01-01',
  due_date_to: '2026-12-31',
});
```

#### Mover Card entre Colunas
```typescript
await cardsApi.moveCard({
  cardId: 'card-id',
  sourceColumnId: 'column-1-id',
  destinationColumnId: 'column-2-id',
  sourcePosition: 0,
  destinationPosition: 2,
});
```

### 4. Real-time com Supabase

#### Subscrever a Mudanças em um Pipeline
```typescript
const subscription = cardsApi.subscribeToPipeline(
  'pipeline-id',
  (payload) => {
    console.log('Mudança detectada:', payload);
    // Atualizar UI
  }
);

// Cleanup
subscription.unsubscribe();
```

#### Subscrever a Mudanças em uma Coluna
```typescript
const subscription = cardsApi.subscribeToColumn(
  'column-id',
  (payload) => {
    console.log('Card atualizado:', payload);
    // Atualizar UI
  }
);
```

## Componentes UI

### CrmKanbanView
Componente principal que renderiza o board completo.

**Props:**
- Nenhuma (gerencia estado internamente)

**Funcionalidades:**
- Seleção de pipeline
- Busca de cards
- Adição de pipelines, estágios e cards
- Atualização em tempo real
- Loading states

### CrmKanbanColumn
Componente que renderiza uma coluna/estágio.

**Props:**
```typescript
{
  column: KanbanColumnWithCards;
  onAddCard?: () => void;
  onEditColumn?: () => void;
  onDeleteColumn?: () => void;
  onCardClick?: (cardId: string) => void;
}
```

**Funcionalidades:**
- Exibição de cards
- Contagem de cards
- Valor total dos cards
- Botão para adicionar card

### CrmKanbanCard
Componente que renderiza um card individual.

**Props:**
```typescript
{
  card: KanbanCardWithRelations;
  onClick?: () => void;
}
```

**Exibe:**
- Título
- Empresa (com logo)
- Valor monetário
- Prioridade (badge colorido)
- Data de vencimento
- Tags
- Avatar do responsável

### CrmKanbanCardModal
Modal para criar/editar cards.

**Props:**
```typescript
{
  open: boolean;
  onClose: () => void;
  pipelineId: string;
  columnId?: string;
  card?: KanbanCard | null;
  onSuccess?: () => void;
}
```

**Campos:**
- Título (obrigatório)
- Descrição
- Estágio
- Empresa (autocomplete)
- Valor (R$)
- Prioridade
- Data de vencimento (date picker)
- Tags (múltiplas, autocomplete com freeSolo)

### CrmKanbanPipelineModal
Modal para criar/editar pipelines.

**Props:**
```typescript
{
  open: boolean;
  onClose: () => void;
  organizationId: string;
  pipeline?: KanbanPipeline | null;
  onSuccess?: () => void;
}
```

**Campos:**
- Tipo (vendas, suporte, recrutamento, customizado)
- Template (apenas para novos pipelines)
- Nome
- Descrição
- Cor
- Ícone

### CrmKanbanStageModal
Modal para criar/editar estágios.

**Props:**
```typescript
{
  open: boolean;
  onClose: () => void;
  pipelineId: string;
  stage?: KanbanColumn | null;
  onSuccess?: () => void;
}
```

**Campos:**
- Nome do estágio
- Cor (seletor visual)
- Marcar como estágio final

## Integração com CRM

### Vinculação com Empresas
Cada card pode ser vinculado a uma empresa do CRM:

```typescript
const card = await cardsApi.create({
  // ... outros campos
  company_id: 'company-id',
});
```

O card exibirá automaticamente:
- Nome da empresa
- Logo da empresa
- Link para a página da empresa

### Vinculação com Contatos
Cada card pode ser vinculado a um contato específico:

```typescript
const card = await cardsApi.create({
  // ... outros campos
  contact_id: 'contact-id',
});
```

### Buscar Cards por Empresa
```typescript
const cards = await cardsApi.getByCompany('company-id');
```

### Buscar Cards por Contato
```typescript
const cards = await cardsApi.getByContact('contact-id');
```

## Prioridades

O sistema suporta 4 níveis de prioridade:

| Prioridade | Cor | Ícone |
|------------|-----|-------|
| Baixa (low) | Verde (#4CAF50) | seta para baixo |
| Média (medium) | Azul (#2196F3) | menos |
| Alta (high) | Laranja (#FF9800) | seta para cima |
| Urgente (urgent) | Vermelho (#F44336) | setas duplas |

## Campos Customizados

Cards suportam campos customizados através do campo JSONB:

```typescript
await cardsApi.updateCustomFields('card-id', {
  origem: 'Indicação',
  produto_interesse: 'Plano Enterprise',
  observacoes: 'Cliente VIP',
});
```

## Tags

Sistema de tags flexível:

```typescript
// Adicionar tags
await cardsApi.addTags('card-id', ['Quente', 'VIP']);

// Remover tag
await cardsApi.removeTag('card-id', 'Frio');

// Filtrar por tags
const cards = await cardsApi.list({
  tags: ['Quente', 'VIP'],
});
```

Tags comuns predefinidas:
- Quente, Frio, Follow-up
- Proposta, Negociação
- Perdido, Ganho
- VIP, Novo, Retorno

## Notificações e Alertas

### Cards Vencidos
```typescript
const overdueCards = await cardsApi.getOverdue();
```

Retorna todos os cards:
- Com data de vencimento anterior à data atual
- Que não foram concluídos
- Que não estão arquivados

## Arquivamento

Cards podem ser arquivados sem serem deletados:

```typescript
// Arquivar
await cardsApi.archive('card-id');

// Desarquivar
await cardsApi.unarchive('card-id');

// Buscar arquivados
const archivedCards = await cardsApi.list({
  is_archived: true,
});
```

## Duplicação

### Duplicar Pipeline
```typescript
const newPipeline = await pipelinesApi.duplicate('pipeline-id');
```

Cria uma cópia completa do pipeline incluindo todos os estágios (mas não os cards).

### Duplicar Card
```typescript
const newCard = await cardsApi.duplicate('card-id');
```

Cria uma cópia do card no mesmo estágio.

## Estatísticas

### Estatísticas do Pipeline
```typescript
const stats = await pipelinesApi.getStats('pipeline-id');
// Retorna:
// {
//   totalCards: number,
//   totalValue: number,
//   cardsByColumn: { [columnId]: count },
//   cardsByPriority: { [priority]: count }
// }
```

### Valor Total de uma Coluna
```typescript
const totalValue = await columnsApi.getTotalValue('column-id');
```

## Permissões RLS (Row Level Security)

O sistema utiliza RLS do Supabase para garantir que:
- Usuários só acessam dados da sua organização
- Políticas de segurança são aplicadas automaticamente
- Não é necessário filtrar por organization_id nas queries

## Próximos Passos / TODOs

1. **Drag and Drop**: Implementar biblioteca (react-beautiful-dnd ou @dnd-kit) para arrastar cards entre colunas
2. **Comentários**: Sistema de comentários em cards
3. **Anexos**: Upload e gerenciamento de arquivos anexos
4. **Automações**: Sistema de regras de automação (ex: mover card automaticamente após X dias)
5. **Notificações**: Sistema de notificações push para mudanças importantes
6. **Relatórios**: Dashboards e relatórios de performance do pipeline
7. **Exportação**: Exportar pipeline para CSV/Excel
8. **Histórico**: Log de todas as mudanças em um card
9. **Múltiplos Responsáveis**: Melhorar gestão de assigned_to com avatares
10. **Integração Google Calendar**: Sincronizar cards com eventos

## Exemplos de Uso

### Criar Pipeline de Vendas Completo
```typescript
// 1. Criar pipeline
const pipeline = await pipelinesApi.createFromTemplate(
  PIPELINE_TEMPLATES.sales,
  'org-id'
);

// 2. Criar card
const card = await cardsApi.create({
  organization_id: 'org-id',
  pipeline_id: pipeline.id,
  column_id: pipeline.columns[0].id, // Primeira coluna
  title: 'Venda - Empresa XYZ',
  company_id: 'company-xyz-id',
  value: 100000,
  priority: 'high',
  tags: ['Quente', 'Follow-up'],
});
```

### Mover Card pelo Funil
```typescript
// Mover para próximo estágio
const columns = await columnsApi.listByPipeline(pipelineId);
const currentIndex = columns.findIndex(c => c.id === card.column_id);
const nextColumn = columns[currentIndex + 1];

if (nextColumn) {
  await cardsApi.moveCard({
    cardId: card.id,
    sourceColumnId: card.column_id,
    destinationColumnId: nextColumn.id,
    sourcePosition: card.position || 0,
    destinationPosition: 0,
  });
}
```

## Suporte

Para dúvidas ou problemas, consulte:
- Documentação do Supabase: https://supabase.com/docs
- Material-UI: https://mui.com/
- React Hook Form: https://react-hook-form.com/

## Changelog

### v1.0.0 (2026-01-15)
- Implementação inicial do módulo Kanban CRM
- Suporte a múltiplos pipelines
- CRUD completo de pipelines, colunas e cards
- Integração com empresas e contatos do CRM
- Real-time via Supabase subscriptions
- Filtros avançados
- Sistema de tags e prioridades
- Templates predefinidos (vendas, suporte, recrutamento)
