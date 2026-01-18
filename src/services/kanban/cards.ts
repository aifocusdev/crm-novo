'use client';

import type {
  KanbanCard,
  CardFilters,
  CardMoveData,
  KanbanCardInsert,
  KanbanCardUpdate,
  KanbanCardWithRelations,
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
// CARDS API SERVICE
// =====================================================

export const cardsApi = {
  // Listar cards com filtros
  async list(filters?: CardFilters): Promise<KanbanCardWithRelations[]> {
    let query = supabase
      .from('kanban_cards')
      .select(
        `
        *,
        company:crm_companies(id, name, logo_url),
        contact:crm_contacts(id, first_name, last_name, full_name)
      `
      )
      .order('position', { ascending: true });

    // Aplicar filtros
    if (filters?.pipeline_id) {
      query = query.eq('pipeline_id', filters.pipeline_id);
    }

    if (filters?.column_id) {
      query = query.eq('column_id', filters.column_id);
    }

    if (filters?.company_id) {
      query = query.eq('company_id', filters.company_id);
    }

    if (filters?.contact_id) {
      query = query.eq('contact_id', filters.contact_id);
    }

    if (filters?.owner_id) {
      query = query.eq('owner_id', filters.owner_id);
    }

    if (filters?.assigned_to) {
      query = query.contains('assigned_to', [filters.assigned_to]);
    }

    if (filters?.priority) {
      query = query.eq('priority', filters.priority);
    }

    if (filters?.is_archived !== undefined) {
      query = query.eq('is_archived', filters.is_archived);
    } else {
      // Por padrão, não mostrar arquivados
      query = query.eq('is_archived', false);
    }

    if (filters?.tags && filters.tags.length > 0) {
      query = query.contains('tags', filters.tags);
    }

    if (filters?.search) {
      query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
    }

    if (filters?.due_date_from) {
      query = query.gte('due_date', filters.due_date_from);
    }

    if (filters?.due_date_to) {
      query = query.lte('due_date', filters.due_date_to);
    }

    const { data, error } = await query;

    if (error) throw error;
    return data as any[] || [];
  },

  // Listar cards por coluna
  async listByColumn(columnId: string): Promise<KanbanCardWithRelations[]> {
    return this.list({ column_id: columnId });
  },

  // Listar cards por pipeline
  async listByPipeline(pipelineId: string): Promise<KanbanCardWithRelations[]> {
    return this.list({ pipeline_id: pipelineId });
  },

  // Buscar card por ID
  async getById(id: string): Promise<KanbanCardWithRelations | null> {
    const { data, error } = await supabase
      .from('kanban_cards')
      .select(
        `
        *,
        company:crm_companies(id, name, logo_url),
        contact:crm_contacts(id, first_name, last_name, full_name)
      `
      )
      .eq('id', id)
      .single();

    if (error) throw error;
    return data as any;
  },

  // Criar novo card
  async create(card: Omit<KanbanCardInsert, 'organization_id'>): Promise<KanbanCard> {
    const orgId = await getOrganizationId();

    const { data, error } = await supabase
      .from('kanban_cards')
      .insert([{ ...card, organization_id: orgId }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Atualizar card
  async update(id: string, updates: KanbanCardUpdate): Promise<KanbanCard> {
    const { data, error } = await supabase
      .from('kanban_cards')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Deletar card
  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('kanban_cards').delete().eq('id', id);

    if (error) throw error;
  },

  // Mover card entre colunas
  async moveCard(moveData: CardMoveData): Promise<void> {
    const { cardId, sourceColumnId, destinationColumnId, destinationPosition } = moveData;

    // Se moveu para outra coluna
    if (sourceColumnId !== destinationColumnId) {
      // Atualizar coluna e posição do card
      await supabase
        .from('kanban_cards')
        .update({
          column_id: destinationColumnId,
          position: destinationPosition,
        })
        .eq('id', cardId);

      // Reordenar cards na coluna de origem
      const sourceCards = await this.listByColumn(sourceColumnId);
      await this.reorderCardsInColumn(sourceColumnId, sourceCards.map((c) => c.id));

      // Reordenar cards na coluna de destino
      const destCards = await this.listByColumn(destinationColumnId);
      await this.reorderCardsInColumn(destinationColumnId, destCards.map((c) => c.id));
    } else {
      // Moveu dentro da mesma coluna
      await supabase
        .from('kanban_cards')
        .update({ position: destinationPosition })
        .eq('id', cardId);

      const cards = await this.listByColumn(sourceColumnId);
      await this.reorderCardsInColumn(sourceColumnId, cards.map((c) => c.id));
    }
  },

  // Reordenar cards em uma coluna
  async reorderCardsInColumn(columnId: string, cardIds: string[]): Promise<void> {
    const updates = cardIds.map((id, index) => ({
      id,
      column_id: columnId,
      position: index,
    }));

    // Update position for each card
    for (const update of updates) {
      await supabase
        .from('kanban_cards')
        .update({ position: update.position })
        .eq('id', update.id)
        .eq('column_id', update.column_id);
    }
  },

  // Arquivar card
  async archive(id: string): Promise<KanbanCard> {
    return this.update(id, { is_archived: true });
  },

  // Desarquivar card
  async unarchive(id: string): Promise<KanbanCard> {
    return this.update(id, { is_archived: false });
  },

  // Adicionar tags
  async addTags(id: string, tags: string[]): Promise<KanbanCard> {
    const card = await this.getById(id);
    if (!card) throw new Error('Card não encontrado');

    const existingTags = card.tags || [];
    const newTags = Array.from(new Set([...existingTags, ...tags]));

    return this.update(id, { tags: newTags });
  },

  // Remover tag
  async removeTag(id: string, tag: string): Promise<KanbanCard> {
    const card = await this.getById(id);
    if (!card) throw new Error('Card não encontrado');

    const tags = (card.tags || []).filter((t) => t !== tag);

    return this.update(id, { tags });
  },

  // Adicionar usuário atribuído
  async addAssignee(id: string, userId: string): Promise<KanbanCard> {
    const card = await this.getById(id);
    if (!card) throw new Error('Card não encontrado');

    const assignedTo = card.assigned_to || [];
    if (!assignedTo.includes(userId)) {
      assignedTo.push(userId);
    }

    return this.update(id, { assigned_to: assignedTo });
  },

  // Remover usuário atribuído
  async removeAssignee(id: string, userId: string): Promise<KanbanCard> {
    const card = await this.getById(id);
    if (!card) throw new Error('Card não encontrado');

    const assignedTo = (card.assigned_to || []).filter((uid) => uid !== userId);

    return this.update(id, { assigned_to: assignedTo });
  },

  // Marcar como concluído
  async markAsCompleted(id: string): Promise<KanbanCard> {
    return this.update(id, { completed_at: new Date().toISOString() });
  },

  // Desmarcar conclusão
  async unmarkAsCompleted(id: string): Promise<KanbanCard> {
    return this.update(id, { completed_at: null });
  },

  // Duplicar card
  async duplicate(id: string): Promise<KanbanCard> {
    const original = await this.getById(id);
    if (!original) throw new Error('Card não encontrado');

    // Buscar última posição na coluna
    const cards = await this.listByColumn(original.column_id);
    const maxPosition = Math.max(...cards.map((card) => card.position || 0), -1);

    return this.create({
      pipeline_id: original.pipeline_id,
      column_id: original.column_id,
      title: `${original.title} (Cópia)`,
      description: original.description,
      value: original.value,
      priority: original.priority,
      position: maxPosition + 1,
      company_id: original.company_id,
      contact_id: original.contact_id,
      owner_id: original.owner_id,
      tags: original.tags,
      custom_fields: original.custom_fields,
      is_archived: false,
    });
  },

  // Buscar cards vencidos
  async getOverdue(): Promise<KanbanCardWithRelations[]> {
    const now = new Date().toISOString();

    const { data, error } = await supabase
      .from('kanban_cards')
      .select(
        `
        *,
        company:crm_companies(id, name, logo_url),
        contact:crm_contacts(id, first_name, last_name, full_name)
      `
      )
      .lt('due_date', now)
      .is('completed_at', null)
      .eq('is_archived', false)
      .order('due_date', { ascending: true });

    if (error) throw error;
    return data as any[] || [];
  },

  // Buscar cards por empresa
  async getByCompany(companyId: string): Promise<KanbanCardWithRelations[]> {
    return this.list({ company_id: companyId });
  },

  // Buscar cards por contato
  async getByContact(contactId: string): Promise<KanbanCardWithRelations[]> {
    return this.list({ contact_id: contactId });
  },

  // Atualizar campos customizados
  async updateCustomFields(
    id: string,
    customFields: Record<string, any>
  ): Promise<KanbanCard> {
    const card = await this.getById(id);
    if (!card) throw new Error('Card não encontrado');

    const updatedFields = {
      ...card.custom_fields,
      ...customFields,
    };

    return this.update(id, { custom_fields: updatedFields });
  },

  // Subscrever a mudanças em tempo real
  subscribeToColumn(columnId: string, callback: (payload: any) => void) {
    return supabase
      .channel(`column_${columnId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'kanban_cards',
          filter: `column_id=eq.${columnId}`,
        },
        callback
      )
      .subscribe();
  },

  // Subscrever a mudanças em um pipeline
  subscribeToPipeline(pipelineId: string, callback: (payload: any) => void) {
    return supabase
      .channel(`pipeline_${pipelineId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'kanban_cards',
          filter: `pipeline_id=eq.${pipelineId}`,
        },
        callback
      )
      .subscribe();
  },
};
