'use client';

import type { Notification } from 'src/services/notifications';

import { useState, useEffect, useCallback } from 'react';

import { notificationsService } from 'src/services/notifications';

import { useAuthContext } from 'src/auth/hooks';

// =====================================================
// HOOK: useNotifications
// Gerencia notificacoes em tempo real
// =====================================================

export function useNotifications() {
  const { user } = useAuthContext();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Carregar notificacoes
  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const [notifs, count] = await Promise.all([
        notificationsService.list(),
        notificationsService.getUnreadCount(),
      ]);
      setNotifications(notifs);
      setUnreadCount(count);
    } catch (error) {
      console.error('Erro ao carregar notificacoes:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Marcar como lida
  const markAsRead = useCallback(async (id: string) => {
    const success = await notificationsService.markAsRead(id);
    if (success) {
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true, read_at: new Date().toISOString() } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    }
    return success;
  }, []);

  // Marcar todas como lidas
  const markAllAsRead = useCallback(async () => {
    const success = await notificationsService.markAllAsRead();
    if (success) {
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, is_read: true, read_at: new Date().toISOString() }))
      );
      setUnreadCount(0);
    }
    return success;
  }, []);

  // Excluir notificacao
  const deleteNotification = useCallback(async (id: string) => {
    const notification = notifications.find((n) => n.id === id);
    const success = await notificationsService.delete(id);
    if (success) {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      if (notification && !notification.is_read) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    }
    return success;
  }, [notifications]);

  // Efeito para carregar e escutar notificacoes em tempo real
  useEffect(() => {
    if (!user?.id) return undefined;

    // Carregar notificacoes iniciais
    fetchNotifications();

    // Inscrever para atualizacoes em tempo real
    const unsubscribe = notificationsService.subscribeToNotifications(
      user.id,
      (newNotification) => {
        setNotifications((prev) => [newNotification, ...prev]);
        setUnreadCount((prev) => prev + 1);
      }
    );

    return unsubscribe;
  }, [user?.id, fetchNotifications]);

  return {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    refresh: fetchNotifications,
  };
}
