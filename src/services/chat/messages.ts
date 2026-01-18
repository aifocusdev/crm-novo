'use client';

import type {
  ChatMessage,
  MessageFilters,
  ChatMessageInsert,
  ChatMessageUpdate,
  ChatMessageWithRelations,
} from 'src/types/chat';

import { supabase } from 'src/lib/supabase';

// =====================================================
// MESSAGES API SERVICE
// =====================================================

export const messagesApi = {
  // Listar mensagens com filtros
  async list(filters?: MessageFilters): Promise<ChatMessageWithRelations[]> {
    let query = supabase
      .from('chat_messages')
      .select(
        `
        *,
        quoted_message:chat_messages(*)
      `
      )
      .eq('is_deleted', false)
      .order('created_at', { ascending: true });

    // Aplicar filtros
    if (filters?.conversation_id) {
      query = query.eq('conversation_id', filters.conversation_id);
    }

    if (filters?.sender_type && filters.sender_type.length > 0) {
      query = query.in('sender_type', filters.sender_type);
    }

    if (filters?.content_type && filters.content_type.length > 0) {
      query = query.in('content_type', filters.content_type);
    }

    if (filters?.is_read !== undefined) {
      query = query.eq('is_read', filters.is_read);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Erro ao listar mensagens:', error);
      throw new Error('Erro ao listar mensagens');
    }

    return (data as any[]) || [];
  },

  // Listar mensagens de uma conversa
  async listByConversation(conversationId: string): Promise<ChatMessageWithRelations[]> {
    return this.list({ conversation_id: conversationId });
  },

  // Buscar mensagem por ID
  async getById(id: string): Promise<ChatMessageWithRelations | null> {
    const { data, error } = await supabase
      .from('chat_messages')
      .select(
        `
        *,
        quoted_message:chat_messages(*)
      `
      )
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      console.error('Erro ao buscar mensagem:', error);
      throw new Error('Erro ao buscar mensagem');
    }

    return data as any;
  },

  // Criar nova mensagem
  async create(message: Omit<ChatMessageInsert, 'organization_id'>): Promise<ChatMessage> {
    const { data, error } = await supabase
      .from('chat_messages')
      .insert([message as ChatMessageInsert])
      .select()
      .single();

    if (error) {
      console.error('Erro ao criar mensagem:', error);
      throw new Error('Erro ao criar mensagem');
    }

    // Atualizar a conversa com a ultima mensagem e incrementar contador de nao lidas
    if (data.conversation_id) {
      try {
        await supabase.rpc('update_conversation_last_message', {
          p_conversation_id: data.conversation_id,
          p_message_id: data.id,
        });
      } catch (rpcError) {
        console.warn('Erro ao atualizar ultima mensagem (funcao RPC pode nao existir):', rpcError);
      }

      // Incrementar contador de não lidas se a mensagem não for do usuário
      if (message.sender_type !== 'user') {
        const { data: conversation } = await supabase
          .from('chat_conversations')
          .select('unread_count')
          .eq('id', data.conversation_id)
          .single();

        if (conversation) {
          await supabase
            .from('chat_conversations')
            .update({
              unread_count: (conversation.unread_count || 0) + 1,
              updated_at: new Date().toISOString(),
            })
            .eq('id', data.conversation_id);
        }
      }
    }

    return data;
  },

  // Atualizar mensagem
  async update(
    id: string,
    updates: ChatMessageUpdate
  ): Promise<ChatMessage> {
    const { data, error } = await supabase
      .from('chat_messages')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Erro ao atualizar mensagem:', error);
      throw new Error('Erro ao atualizar mensagem');
    }

    return data;
  },

  // Deletar mensagem (soft delete)
  async delete(id: string): Promise<ChatMessage> {
    const { data, error } = await supabase
      .from('chat_messages')
      .update({
        is_deleted: true,
        content: 'Mensagem deletada',
        attachments: null,
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Erro ao deletar mensagem:', error);
      throw new Error('Erro ao deletar mensagem');
    }

    return data;
  },

  // Marcar mensagem como lida
  async markAsRead(id: string): Promise<ChatMessage> {
    const { data, error } = await supabase
      .from('chat_messages')
      .update({ is_read: true })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Erro ao marcar mensagem como lida:', error);
      throw new Error('Erro ao marcar mensagem como lida');
    }

    return data;
  },

  // Marcar múltiplas mensagens como lidas
  async markMultipleAsRead(messageIds: string[]): Promise<void> {
    const { error } = await supabase
      .from('chat_messages')
      .update({ is_read: true })
      .in('id', messageIds);

    if (error) {
      console.error('Erro ao marcar mensagens como lidas:', error);
      throw new Error('Erro ao marcar mensagens como lidas');
    }
  },

  // Marcar todas as mensagens de uma conversa como lidas
  async markAllAsReadInConversation(conversationId: string): Promise<void> {
    const { error } = await supabase
      .from('chat_messages')
      .update({ is_read: true })
      .eq('conversation_id', conversationId)
      .eq('is_read', false);

    if (error) {
      console.error('Erro ao marcar mensagens da conversa como lidas:', error);
      throw new Error('Erro ao marcar mensagens como lidas');
    }

    // Resetar contador de não lidas da conversa
    await supabase
      .from('chat_conversations')
      .update({ unread_count: 0 })
      .eq('id', conversationId);
  },

  // Obter mensagens não lidas
  async getUnread(conversationId?: string): Promise<ChatMessageWithRelations[]> {
    const filters: MessageFilters = { is_read: false };
    if (conversationId) {
      filters.conversation_id = conversationId;
    }
    return this.list(filters);
  },

  // Obter contagem de mensagens não lidas
  async getUnreadCount(conversationId?: string): Promise<number> {
    let query = supabase
      .from('chat_messages')
      .select('id', { count: 'exact', head: true })
      .eq('is_read', false)
      .eq('is_deleted', false);

    if (conversationId) {
      query = query.eq('conversation_id', conversationId);
    }

    const { count, error } = await query;

    if (error) {
      console.error('Erro ao contar mensagens não lidas:', error);
      throw new Error('Erro ao contar mensagens não lidas');
    }

    return count || 0;
  },

  // Obter última mensagem de uma conversa
  async getLastMessage(conversationId: string): Promise<ChatMessage | null> {
    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .eq('is_deleted', false)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      console.error('Erro ao buscar última mensagem:', error);
      return null;
    }

    return data;
  },

  // Buscar mensagens por conteúdo
  async search(searchTerm: string, conversationId?: string): Promise<ChatMessageWithRelations[]> {
    let query = supabase
      .from('chat_messages')
      .select(
        `
        *,
        quoted_message:chat_messages(*)
      `
      )
      .eq('is_deleted', false)
      .ilike('content', `%${searchTerm}%`)
      .order('created_at', { ascending: false });

    if (conversationId) {
      query = query.eq('conversation_id', conversationId);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Erro ao buscar mensagens:', error);
      throw new Error('Erro ao buscar mensagens');
    }

    return (data as any[]) || [];
  },

  // Obter mensagens com anexos
  async getWithAttachments(conversationId?: string): Promise<ChatMessageWithRelations[]> {
    let query = supabase
      .from('chat_messages')
      .select(
        `
        *,
        quoted_message:chat_messages(*)
      `
      )
      .eq('is_deleted', false)
      .not('attachments', 'is', null)
      .order('created_at', { ascending: false });

    if (conversationId) {
      query = query.eq('conversation_id', conversationId);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Erro ao buscar mensagens com anexos:', error);
      throw new Error('Erro ao buscar mensagens com anexos');
    }

    return (data as any[]) || [];
  },

  // Subscrever a novas mensagens em uma conversa
  subscribeToMessages(conversationId: string, callback: (payload: any) => void) {
    return supabase
      .channel(`messages_${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'chat_messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        callback
      )
      .subscribe();
  },

  // Subscrever a todas as mensagens (global)
  subscribeToAllMessages(callback: (payload: any) => void) {
    return supabase
      .channel('all_messages_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'chat_messages',
        },
        callback
      )
      .subscribe();
  },

  // Enviar mensagem com atualização automática da conversa
  async sendMessage(
    conversationId: string,
    content: string,
    senderId: string | null,
    options?: {
      senderType?: 'user' | 'contact' | 'system' | 'bot';
      contentType?: 'text' | 'image' | 'file' | 'audio' | 'video' | 'location';
      attachments?: any;
      quotedMessageId?: string;
      metadata?: any;
    }
  ): Promise<ChatMessage> {
    const message = await this.create({
      conversation_id: conversationId,
      content,
      sender_id: senderId,
      sender_type: options?.senderType || 'user',
      content_type: options?.contentType || 'text',
      attachments: options?.attachments,
      quoted_message_id: options?.quotedMessageId,
      is_read: options?.senderType === 'user', // Marca como lida se for do usuario
    });

    return message;
  },
};
