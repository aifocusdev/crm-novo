'use client';

import type {
  ChatStatus,
  ChatConversation,
  ConversationFilters,
  ChatConversationInsert,
  ChatConversationUpdate,
  ChatConversationWithRelations,
} from 'src/types/chat';

import { supabase } from 'src/lib/supabase';

// =====================================================
// CONVERSATIONS API SERVICE
// =====================================================

export const conversationsApi = {
  // Listar todas as conversas com filtros
  async list(filters?: ConversationFilters): Promise<ChatConversationWithRelations[]> {
    let query = supabase
      .from('chat_conversations')
      .select(
        `
        *,
        company:crm_companies(id, name, logo_url),
        contact:crm_contacts(id, first_name, last_name, avatar_url),
        last_message:chat_messages(*)
      `
      )
      .order('updated_at', { ascending: false });

    // Aplicar filtros
    if (filters?.status && filters.status.length > 0) {
      query = query.in('status', filters.status);
    }

    if (filters?.channel && filters.channel.length > 0) {
      query = query.in('channel', filters.channel);
    }

    if (filters?.assigned_to) {
      query = query.eq('assigned_to', filters.assigned_to);
    }

    if (filters?.company_id) {
      query = query.eq('company_id', filters.company_id);
    }

    if (filters?.contact_id) {
      query = query.eq('contact_id', filters.contact_id);
    }

    if (filters?.priority && filters.priority.length > 0) {
      query = query.in('priority', filters.priority);
    }

    if (filters?.search) {
      query = query.or(`subject.ilike.%${filters.search}%,contact_name.ilike.%${filters.search}%`);
    }

    const { data, error } = await query;

    if (error) {
      // Apenas loga erros reais, não dados vazios
      if (error.code !== 'PGRST116') {
        console.error('Erro ao listar conversas:', error);
      }
      // Retornar array vazio em vez de erro para não quebrar a UI
      return [];
    }

    // Processar dados para garantir tipagem correta
    return (data as any[]) || [];
  },

  // Buscar conversa por ID
  async getById(id: string): Promise<ChatConversationWithRelations | null> {
    const { data, error } = await supabase
      .from('chat_conversations')
      .select(
        `
        *,
        company:crm_companies(id, name, logo_url),
        contact:crm_contacts(id, first_name, last_name, avatar_url),
        last_message:chat_messages(*)
      `
      )
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      console.error('Erro ao buscar conversa:', error);
      throw new Error('Erro ao buscar conversa');
    }

    return data as any;
  },

  // Criar nova conversa
  async create(conversation: Omit<ChatConversationInsert, 'organization_id'>): Promise<ChatConversation> {
    const { data, error } = await supabase
      .from('chat_conversations')
      .insert([conversation as ChatConversationInsert])
      .select()
      .single();

    if (error) {
      console.error('Erro ao criar conversa:', error);
      throw new Error('Erro ao criar conversa');
    }

    return data;
  },

  // Atualizar conversa
  async update(
    id: string,
    updates: ChatConversationUpdate
  ): Promise<ChatConversation> {
    const { data, error } = await supabase
      .from('chat_conversations')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Erro ao atualizar conversa:', error);
      throw new Error('Erro ao atualizar conversa');
    }

    return data;
  },

  // Deletar conversa
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('chat_conversations')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Erro ao deletar conversa:', error);
      throw new Error('Erro ao deletar conversa');
    }
  },

  // Marcar todas as mensagens como lidas
  async markAsRead(id: string): Promise<void> {
    // Atualizar unread_count para 0
    const { error: conversationError } = await supabase
      .from('chat_conversations')
      .update({ unread_count: 0 })
      .eq('id', id);

    if (conversationError) {
      console.error('Erro ao atualizar contador de não lidas:', conversationError);
      throw new Error('Erro ao marcar conversa como lida');
    }

    // Marcar todas as mensagens da conversa como lidas
    const { error: messagesError } = await supabase
      .from('chat_messages')
      .update({ is_read: true })
      .eq('conversation_id', id)
      .eq('is_read', false);

    if (messagesError) {
      console.error('Erro ao marcar mensagens como lidas:', messagesError);
      throw new Error('Erro ao marcar mensagens como lidas');
    }
  },

  // Atribuir conversa a um usuário
  async assignTo(id: string, userId: string | null): Promise<ChatConversation> {
    const { data, error } = await supabase
      .from('chat_conversations')
      .update({ assigned_to: userId })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Erro ao atribuir conversa:', error);
      throw new Error('Erro ao atribuir conversa');
    }

    return data;
  },

  // Atualizar status da conversa
  async updateStatus(id: string, status: ChatStatus): Promise<ChatConversation> {
    const { data, error } = await supabase
      .from('chat_conversations')
      .update({ status })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Erro ao atualizar status da conversa:', error);
      throw new Error('Erro ao atualizar status da conversa');
    }

    return data;
  },

  // Obter conversas por status
  async getByStatus(status: ChatStatus): Promise<ChatConversationWithRelations[]> {
    return this.list({ status: [status] });
  },

  // Obter conversas não atribuídas
  async getUnassigned(): Promise<ChatConversationWithRelations[]> {
    const { data, error } = await supabase
      .from('chat_conversations')
      .select(
        `
        *,
        company:crm_companies(id, name, logo_url),
        contact:crm_contacts(id, first_name, last_name, avatar_url),
        last_message:chat_messages(*)
      `
      )
      .is('assigned_to', null)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Erro ao buscar conversas não atribuídas:', error);
      throw new Error('Erro ao buscar conversas não atribuídas');
    }

    return (data as any[]) || [];
  },

  // Obter conversas por empresa
  async getByCompany(companyId: string): Promise<ChatConversationWithRelations[]> {
    return this.list({ company_id: companyId });
  },

  // Obter conversas por contato
  async getByContact(contactId: string): Promise<ChatConversationWithRelations[]> {
    return this.list({ contact_id: contactId });
  },

  // Obter conversas ativas (abertas ou pendentes)
  async getActive(): Promise<ChatConversationWithRelations[]> {
    return this.list({ status: ['open', 'pending'] });
  },

  // Obter estatísticas de conversas
  async getStats(): Promise<{
    total: number;
    open: number;
    pending: number;
    resolved: number;
    closed: number;
    unassigned: number;
    unread: number;
  }> {
    const { data, error } = await supabase
      .from('chat_conversations')
      .select('status, assigned_to, unread_count');

    if (error) {
      console.error('Erro ao obter estatísticas:', error);
      throw new Error('Erro ao obter estatísticas');
    }

    const stats = {
      total: data?.length || 0,
      open: 0,
      pending: 0,
      resolved: 0,
      closed: 0,
      unassigned: 0,
      unread: 0,
    };

    data?.forEach((conversation: any) => {
      // Contar por status
      if (conversation.status === 'open') stats.open++;
      if (conversation.status === 'pending') stats.pending++;
      if (conversation.status === 'resolved') stats.resolved++;
      if (conversation.status === 'closed') stats.closed++;

      // Contar não atribuídas
      if (!conversation.assigned_to) stats.unassigned++;

      // Contar não lidas
      if (conversation.unread_count > 0) stats.unread++;
    });

    return stats;
  },

  // Subscrever a mudanças em tempo real
  subscribeToConversations(callback: (payload: any) => void) {
    return supabase
      .channel('chat_conversations_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'chat_conversations',
        },
        callback
      )
      .subscribe();
  },

  // Subscrever a uma conversa específica
  subscribeToConversation(conversationId: string, callback: (payload: any) => void) {
    return supabase
      .channel(`conversation_${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'chat_conversations',
          filter: `id=eq.${conversationId}`,
        },
        callback
      )
      .subscribe();
  },
};
