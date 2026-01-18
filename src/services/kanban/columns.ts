'use client';

import type {
  KanbanColumn,
  KanbanColumnInsert,
  KanbanColumnUpdate,
  KanbanColumnWithCards,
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
// COLUMNS API SERVICE
// =====================================================

export const columnsApi = {
  // Listar colunas por pipeline
  async listByPipeline(pipelineId: string): Promise<KanbanColumn[]> {
    const { data, error } = await supabase
      .from('kanban_columns')
      .select('*')
      .eq('pipeline_id', pipelineId)
      .order('position', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  // Buscar coluna por ID
  async getById(id: string): Promise<KanbanColumn | null> {
    const { data, error } = await supabase
      .from('kanban_columns')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  },

  // Buscar coluna com cards
  async getByIdWithCards(id: string): Promise<KanbanColumnWithCards | null> {
    const { data, error } = await supabase
      .from('kanban_columns')
      .select(
        `
        *,
        cards:kanban_cards(
          *,
          company:crm_companies(id, name, logo_url),
          contact:crm_contacts(id, first_name, last_name, full_name)
        )
      `
      )
      .eq('id', id)
      .single();

    if (error) throw error;
    return data as any;
  },

  // Criar nova coluna
  async create(column: Omit<KanbanColumnInsert, 'organization_id'>): Promise<KanbanColumn> {
    const orgId = await getOrganizationId();

    const { data, error } = await supabase
      .from('kanban_columns')
      .insert([{ ...column, organization_id: orgId }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Atualizar coluna
  async update(id: string, updates: KanbanColumnUpdate): Promise<KanbanColumn> {
    const { data, error } = await supabase
      .from('kanban_columns')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Deletar coluna
  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('kanban_columns').delete().eq('id', id);

    if (error) throw error;
  },

  // Reordenar colunas
  async reorder(pipelineId: string, columnIds: string[]): Promise<void> {
    const updates = columnIds.map((id, index) => ({
      id,
      pipeline_id: pipelineId,
      position: index,
    }));

    // Update position for each column
    for (const update of updates) {
      await supabase
        .from('kanban_columns')
        .update({ position: update.position })
        .eq('id', update.id)
        .eq('pipeline_id', update.pipeline_id);
    }
  },

  // Mover coluna
  async moveColumn(
    columnId: string,
    fromPosition: number,
    toPosition: number,
    pipelineId: string
  ): Promise<void> {
    const columns = await this.listByPipeline(pipelineId);

    // Recalcular posições
    const newOrder = [...columns];
    const [movedColumn] = newOrder.splice(fromPosition, 1);
    newOrder.splice(toPosition, 0, movedColumn);

    // Atualizar posições
    await this.reorder(
      pipelineId,
      newOrder.map((col) => col.id)
    );
  },

  // Obter contagem de cards por coluna
  async getCardCount(columnId: string): Promise<number> {
    const { count, error } = await supabase
      .from('kanban_cards')
      .select('*', { count: 'exact', head: true })
      .eq('column_id', columnId)
      .eq('is_archived', false);

    if (error) throw error;
    return count || 0;
  },

  // Obter valor total dos cards na coluna
  async getTotalValue(columnId: string): Promise<number> {
    const { data, error } = await supabase
      .from('kanban_cards')
      .select('value')
      .eq('column_id', columnId)
      .eq('is_archived', false);

    if (error) throw error;

    return data?.reduce((sum, card) => sum + (card.value || 0), 0) || 0;
  },

  // Marcar/desmarcar como estágio final
  async toggleFinalStage(id: string, isFinalStage: boolean): Promise<KanbanColumn> {
    return this.update(id, { is_final_stage: isFinalStage });
  },

  // Duplicar coluna
  async duplicate(id: string): Promise<KanbanColumn> {
    const original = await this.getById(id);
    if (!original) throw new Error('Coluna não encontrada');

    // Buscar última posição
    const columns = await this.listByPipeline(original.pipeline_id);
    const maxPosition = Math.max(...columns.map((col) => col.position), -1);

    return this.create({
      pipeline_id: original.pipeline_id,
      name: `${original.name} (Cópia)`,
      color: original.color,
      position: maxPosition + 1,
      is_final_stage: original.is_final_stage,
      automation_rules: original.automation_rules,
    });
  },

  // Atualizar regras de automação
  async updateAutomationRules(
    id: string,
    rules: Record<string, any>
  ): Promise<KanbanColumn> {
    return this.update(id, { automation_rules: rules });
  },
};
