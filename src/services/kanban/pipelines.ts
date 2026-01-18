'use client';

import type {
  KanbanPipeline,
  PipelineFilters,
  PipelineTemplate,
  KanbanPipelineInsert,
  KanbanPipelineUpdate,
  KanbanPipelineWithColumns,
} from 'src/types/kanban-crm';

import { supabase } from 'src/lib/supabase';

// =====================================================
// HELPERS
// =====================================================

async function getOrganizationId(): Promise<string> {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('Usuário não autenticado');
  }

  const { data: member } = await supabase
    .from('organization_members')
    .select('organization_id')
    .eq('user_id', user.id)
    .eq('is_active', true)
    .single();

  if (member?.organization_id) {
    return member.organization_id;
  }

  throw new Error('Usuário sem organização');
}

// =====================================================
// PIPELINES API SERVICE
// =====================================================

export const pipelinesApi = {
  // Listar todos os pipelines
  async list(filters?: PipelineFilters): Promise<KanbanPipeline[]> {
    let query = supabase
      .from('kanban_pipelines')
      .select('*')
      .order('position', { ascending: true })
      .order('created_at', { ascending: false });

    // Aplicar filtros
    if (filters?.type) {
      query = query.eq('type', filters.type);
    }

    if (filters?.is_active !== undefined) {
      query = query.eq('is_active', filters.is_active);
    }

    if (filters?.search) {
      query = query.or(`name.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
    }

    const { data, error } = await query;

    if (error) throw error;
    return data || [];
  },

  // Buscar pipeline por ID
  async getById(id: string): Promise<KanbanPipeline | null> {
    const { data, error } = await supabase
      .from('kanban_pipelines')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  },

  // Buscar pipeline com colunas
  async getByIdWithColumns(id: string): Promise<KanbanPipelineWithColumns | null> {
    const { data, error } = await supabase
      .from('kanban_pipelines')
      .select(
        `
        *,
        columns:kanban_columns(*)
      `
      )
      .eq('id', id)
      .single();

    if (error) throw error;
    return data as any;
  },

  // Criar novo pipeline
  async create(pipeline: Omit<KanbanPipelineInsert, 'organization_id'>): Promise<KanbanPipeline> {
    const orgId = await getOrganizationId();

    const { data, error } = await supabase
      .from('kanban_pipelines')
      .insert([{ ...pipeline, organization_id: orgId }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Atualizar pipeline
  async update(id: string, updates: KanbanPipelineUpdate): Promise<KanbanPipeline> {
    const { data, error } = await supabase
      .from('kanban_pipelines')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Deletar pipeline
  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('kanban_pipelines').delete().eq('id', id);

    if (error) throw error;
  },

  // Reordenar pipelines
  async reorder(pipelineIds: string[]): Promise<void> {
    const updates = pipelineIds.map((id, index) => ({
      id,
      position: index,
    }));

    const { error } = await supabase.from('kanban_pipelines').upsert(updates);

    if (error) throw error;
  },

  // Ativar/desativar pipeline
  async toggleActive(id: string, isActive: boolean): Promise<KanbanPipeline> {
    return this.update(id, { is_active: isActive });
  },

  // Criar pipeline a partir de template
  async createFromTemplate(
    template: PipelineTemplate,
    _organizationId: string
  ): Promise<KanbanPipelineWithColumns> {
    // Criar pipeline
    const pipeline = await this.create({
      name: template.name,
      description: template.description,
      type: template.type,
      color: template.color,
      icon: template.icon,
      is_active: true,
    });

    // Criar colunas
    const columns = await Promise.all(
      template.columns.map((col, index) =>
        supabase
          .from('kanban_columns')
          .insert([
            {
              pipeline_id: pipeline.id,
              name: col.name,
              color: col.color,
              position: index,
              is_final_stage: col.is_final_stage,
            },
          ])
          .select()
          .single()
      )
    );

    const columnsData = columns.map((c) => c.data).filter((c) => c !== null);

    return {
      ...pipeline,
      columns: columnsData as any[],
    };
  },

  // Duplicar pipeline
  async duplicate(id: string): Promise<KanbanPipelineWithColumns> {
    const original = await this.getByIdWithColumns(id);
    if (!original) throw new Error('Pipeline não encontrado');

    // Criar novo pipeline
    const newPipeline = await this.create({
      name: `${original.name} (Cópia)`,
      description: original.description,
      type: original.type,
      color: original.color,
      icon: original.icon,
      is_active: original.is_active,
    });

    // Duplicar colunas
    const columns = await Promise.all(
      original.columns.map((col) =>
        supabase
          .from('kanban_columns')
          .insert([
            {
              pipeline_id: newPipeline.id,
              name: col.name,
              color: col.color,
              position: col.position,
              is_final_stage: col.is_final_stage,
              automation_rules: col.automation_rules,
            },
          ])
          .select()
          .single()
      )
    );

    const columnsData = columns.map((c) => c.data).filter((c) => c !== null);

    return {
      ...newPipeline,
      columns: columnsData as any[],
    };
  },

  // Obter estatísticas do pipeline
  async getStats(id: string): Promise<{
    totalCards: number;
    totalValue: number;
    cardsByColumn: Record<string, number>;
    cardsByPriority: Record<string, number>;
  }> {
    const { data: cards } = await supabase
      .from('kanban_cards')
      .select('column_id, value, priority')
      .eq('pipeline_id', id)
      .eq('is_archived', false);

    const stats = {
      totalCards: cards?.length || 0,
      totalValue: cards?.reduce((sum, card) => sum + (card.value || 0), 0) || 0,
      cardsByColumn: {} as Record<string, number>,
      cardsByPriority: {} as Record<string, number>,
    };

    cards?.forEach((card) => {
      // Por coluna
      stats.cardsByColumn[card.column_id] = (stats.cardsByColumn[card.column_id] || 0) + 1;

      // Por prioridade
      if (card.priority) {
        stats.cardsByPriority[card.priority] = (stats.cardsByPriority[card.priority] || 0) + 1;
      }
    });

    return stats;
  },
};

// =====================================================
// TEMPLATES PREDEFINIDOS
// =====================================================

export const PIPELINE_TEMPLATES: Record<string, PipelineTemplate> = {
  sales: {
    name: 'Funil de Vendas',
    description: 'Pipeline padrão para processo de vendas',
    type: 'sales',
    color: '#4CAF50',
    icon: 'solar:dollar-bold',
    columns: [
      { name: 'Novos Leads', color: '#9E9E9E', is_final_stage: false },
      { name: 'Contato Realizado', color: '#2196F3', is_final_stage: false },
      { name: 'Qualificação', color: '#FF9800', is_final_stage: false },
      { name: 'Proposta Enviada', color: '#9C27B0', is_final_stage: false },
      { name: 'Negociação', color: '#F44336', is_final_stage: false },
      { name: 'Fechado', color: '#4CAF50', is_final_stage: true },
      { name: 'Perdido', color: '#424242', is_final_stage: true },
    ],
  },
  support: {
    name: 'Suporte',
    description: 'Pipeline para gerenciar tickets de suporte',
    type: 'support',
    color: '#2196F3',
    icon: 'solar:headphones-bold',
    columns: [
      { name: 'Novo', color: '#9E9E9E', is_final_stage: false },
      { name: 'Em Andamento', color: '#2196F3', is_final_stage: false },
      { name: 'Aguardando Cliente', color: '#FF9800', is_final_stage: false },
      { name: 'Resolvido', color: '#4CAF50', is_final_stage: true },
      { name: 'Fechado', color: '#424242', is_final_stage: true },
    ],
  },
  recruitment: {
    name: 'Recrutamento',
    description: 'Pipeline para processo de contratação',
    type: 'recruitment',
    color: '#9C27B0',
    icon: 'solar:users-group-rounded-bold',
    columns: [
      { name: 'Triagem', color: '#9E9E9E', is_final_stage: false },
      { name: 'Entrevista RH', color: '#2196F3', is_final_stage: false },
      { name: 'Teste Técnico', color: '#FF9800', is_final_stage: false },
      { name: 'Entrevista Técnica', color: '#9C27B0', is_final_stage: false },
      { name: 'Proposta', color: '#4CAF50', is_final_stage: false },
      { name: 'Contratado', color: '#4CAF50', is_final_stage: true },
      { name: 'Não Aprovado', color: '#424242', is_final_stage: true },
    ],
  },
};
