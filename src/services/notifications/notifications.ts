'use client';

import { supabase } from 'src/lib/supabase';

// =====================================================
// TYPES
// =====================================================

export type NotificationType =
  | 'task_assigned'
  | 'task_completed'
  | 'task_overdue'
  | 'proposal_sent'
  | 'proposal_accepted'
  | 'proposal_rejected'
  | 'contract_signed'
  | 'contract_expiring'
  | 'message_received'
  | 'company_created'
  | 'general';

export interface Notification {
  id: string;
  organization_id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, any> | null;
  is_read: boolean;
  read_at?: string | null;
  created_at: string;
}

export interface NotificationInsert {
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, any> | null;
}

// =====================================================
// HELPERS
// =====================================================

async function getOrganizationId(): Promise<string> {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('Usuario nao autenticado');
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

  throw new Error('Usuario sem organizacao');
}

// =====================================================
// NOTIFICATIONS SERVICE
// =====================================================

export const notificationsService = {
  // Listar notificacoes do usuario
  async list(onlyUnread: boolean = false): Promise<Notification[]> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];

      let query = supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (onlyUnread) {
        query = query.eq('is_read', false);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Erro ao listar notificacoes:', error);
        return [];
      }

      return (data as Notification[]) || [];
    } catch (error) {
      console.error('Erro ao listar notificacoes:', error);
      return [];
    }
  },

  // Contar notificacoes nao lidas
  async getUnreadCount(): Promise<number> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return 0;

      const { count, error } = await supabase
        .from('notifications')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('is_read', false);

      if (error) {
        console.error('Erro ao contar notificacoes:', error);
        return 0;
      }

      return count || 0;
    } catch (error) {
      console.error('Erro ao contar notificacoes:', error);
      return 0;
    }
  },

  // Criar notificacao
  async create(notification: NotificationInsert): Promise<Notification | null> {
    try {
      const orgId = await getOrganizationId();

      const { data, error } = await supabase
        .from('notifications')
        .insert({
          ...notification,
          organization_id: orgId,
          is_read: false,
        })
        .select()
        .single();

      if (error) {
        console.error('Erro ao criar notificacao:', error);
        return null;
      }

      return data as Notification;
    } catch (error) {
      console.error('Erro ao criar notificacao:', error);
      return null;
    }
  },

  // Criar notificacao para multiplos usuarios
  async createBulk(
    userIds: string[],
    type: NotificationType,
    title: string,
    message: string,
    data?: Record<string, any>
  ): Promise<boolean> {
    try {
      const orgId = await getOrganizationId();

      const notifications = userIds.map((userId) => ({
        organization_id: orgId,
        user_id: userId,
        type,
        title,
        message,
        data,
        is_read: false,
      }));

      const { error } = await supabase.from('notifications').insert(notifications);

      if (error) {
        console.error('Erro ao criar notificacoes em lote:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Erro ao criar notificacoes em lote:', error);
      return false;
    }
  },

  // Marcar notificacao como lida
  async markAsRead(id: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('notifications')
        .update({
          is_read: true,
          read_at: new Date().toISOString(),
        })
        .eq('id', id);

      if (error) {
        console.error('Erro ao marcar notificacao como lida:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Erro ao marcar notificacao como lida:', error);
      return false;
    }
  },

  // Marcar todas como lidas
  async markAllAsRead(): Promise<boolean> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return false;

      const { error } = await supabase
        .from('notifications')
        .update({
          is_read: true,
          read_at: new Date().toISOString(),
        })
        .eq('user_id', user.id)
        .eq('is_read', false);

      if (error) {
        console.error('Erro ao marcar todas como lidas:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Erro ao marcar todas como lidas:', error);
      return false;
    }
  },

  // Excluir notificacao
  async delete(id: string): Promise<boolean> {
    try {
      const { error } = await supabase.from('notifications').delete().eq('id', id);

      if (error) {
        console.error('Erro ao excluir notificacao:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Erro ao excluir notificacao:', error);
      return false;
    }
  },

  // Limpar notificacoes antigas (mais de 30 dias)
  async clearOld(): Promise<boolean> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return false;

      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const { error } = await supabase
        .from('notifications')
        .delete()
        .eq('user_id', user.id)
        .lt('created_at', thirtyDaysAgo.toISOString());

      if (error) {
        console.error('Erro ao limpar notificacoes antigas:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Erro ao limpar notificacoes antigas:', error);
      return false;
    }
  },

  // Inscrever para notificacoes em tempo real
  subscribeToNotifications(
    userId: string,
    onNotification: (notification: Notification) => void
  ) {
    const channel = supabase
      .channel(`notifications:${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          onNotification(payload.new as Notification);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },

  // Helpers para criar notificacoes especificas
  async notifyTaskAssigned(
    userId: string,
    taskTitle: string,
    taskId: string
  ): Promise<void> {
    await this.create({
      user_id: userId,
      type: 'task_assigned',
      title: 'Nova tarefa atribuida',
      message: `Voce foi atribuido a tarefa: ${taskTitle}`,
      data: { taskId },
    });
  },

  async notifyTaskOverdue(
    userId: string,
    taskTitle: string,
    taskId: string
  ): Promise<void> {
    await this.create({
      user_id: userId,
      type: 'task_overdue',
      title: 'Tarefa atrasada',
      message: `A tarefa "${taskTitle}" esta atrasada`,
      data: { taskId },
    });
  },

  async notifyProposalAccepted(
    userId: string,
    proposalTitle: string,
    proposalId: string,
    companyName: string
  ): Promise<void> {
    await this.create({
      user_id: userId,
      type: 'proposal_accepted',
      title: 'Proposta aceita!',
      message: `A proposta "${proposalTitle}" foi aceita por ${companyName}`,
      data: { proposalId },
    });
  },

  async notifyContractExpiring(
    userId: string,
    contractTitle: string,
    contractId: string,
    daysUntilExpiry: number
  ): Promise<void> {
    await this.create({
      user_id: userId,
      type: 'contract_expiring',
      title: 'Contrato expirando',
      message: `O contrato "${contractTitle}" expira em ${daysUntilExpiry} dias`,
      data: { contractId, daysUntilExpiry },
    });
  },

  async notifyNewMessage(
    userId: string,
    senderName: string,
    conversationId: string
  ): Promise<void> {
    await this.create({
      user_id: userId,
      type: 'message_received',
      title: 'Nova mensagem',
      message: `Voce recebeu uma nova mensagem de ${senderName}`,
      data: { conversationId },
    });
  },
};
