'use client';

import type { IconButtonProps } from '@mui/material/IconButton';
import type { Notification, NotificationType } from 'src/services/notifications';

import { m } from 'framer-motion';
import { useBoolean } from 'minimal-shared/hooks';
import { useState, useEffect, useCallback } from 'react';

import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import Tabs from '@mui/material/Tabs';
import Badge from '@mui/material/Badge';
import Stack from '@mui/material/Stack';
import Drawer from '@mui/material/Drawer';
import Button from '@mui/material/Button';
import Avatar from '@mui/material/Avatar';
import Tooltip from '@mui/material/Tooltip';
import { alpha } from '@mui/material/styles';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import ListItemText from '@mui/material/ListItemText';
import ListItemButton from '@mui/material/ListItemButton';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { fToNow } from 'src/utils/format-time';

import { notificationsService } from 'src/services/notifications';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { varTap, varHover, transitionTap } from 'src/components/animate';

import { useAuthContext } from 'src/auth/hooks';

// ----------------------------------------------------------------------

const NOTIFICATION_ICONS: Record<NotificationType, { icon: string; color: string }> = {
  task_assigned: { icon: 'solar:checklist-bold', color: 'info' },
  task_completed: { icon: 'solar:check-circle-bold', color: 'success' },
  task_overdue: { icon: 'solar:danger-triangle-bold', color: 'error' },
  proposal_sent: { icon: 'solar:document-text-bold', color: 'primary' },
  proposal_accepted: { icon: 'solar:check-circle-bold', color: 'success' },
  proposal_rejected: { icon: 'solar:close-circle-bold', color: 'error' },
  contract_signed: { icon: 'solar:file-check-bold', color: 'success' },
  contract_expiring: { icon: 'solar:alarm-bold', color: 'warning' },
  message_received: { icon: 'solar:chat-round-dots-bold', color: 'info' },
  company_created: { icon: 'solar:buildings-2-bold', color: 'primary' },
  general: { icon: 'solar:bell-bold', color: 'default' },
};

// ----------------------------------------------------------------------

export type NotificationsDrawerProps = IconButtonProps;

export function NotificationsDrawer({ sx, ...other }: NotificationsDrawerProps) {
  const router = useRouter();
  const { user } = useAuthContext();
  const { value: open, onFalse: onClose, onTrue: onOpen } = useBoolean();

  const [currentTab, setCurrentTab] = useState('all');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const handleChangeTab = useCallback((event: React.SyntheticEvent, newValue: string) => {
    setCurrentTab(newValue);
  }, []);

  // Fetch notifications
  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const [data, count] = await Promise.all([
        notificationsService.list(),
        notificationsService.getUnreadCount(),
      ]);
      setNotifications(data);
      setUnreadCount(count);
    } catch (error) {
      console.error('Erro ao buscar notificacoes:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Subscribe to real-time notifications
  useEffect(() => {
    fetchNotifications();

    if (user?.id) {
      const unsubscribe = notificationsService.subscribeToNotifications(
        user.id,
        (notification) => {
          setNotifications((prev) => [notification, ...prev]);
          setUnreadCount((prev) => prev + 1);
        }
      );

      return () => {
        unsubscribe();
      };
    }

    return undefined;
  }, [fetchNotifications, user?.id]);

  // Mark as read
  const handleMarkAsRead = async (id: string) => {
    await notificationsService.markAsRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
  };

  // Mark all as read
  const handleMarkAllAsRead = async () => {
    await notificationsService.markAllAsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setUnreadCount(0);
  };

  // Navigate based on notification type
  const handleNotificationClick = async (notification: Notification) => {
    if (!notification.is_read) {
      await handleMarkAsRead(notification.id);
    }

    const data = notification.data as Record<string, any> | null;

    if (data) {
      if (data.task_id || data.taskId) {
        router.push(paths.dashboard.tasks.details(data.task_id || data.taskId));
      } else if (data.proposal_id || data.proposalId) {
        router.push(paths.dashboard.proposals.details(data.proposal_id || data.proposalId));
      } else if (data.contract_id || data.contractId) {
        router.push(paths.dashboard.contracts.details(data.contract_id || data.contractId));
      } else if (data.conversation_id || data.conversationId) {
        router.push(paths.dashboard.chat.root);
      }
    }

    onClose();
  };

  // Filter notifications based on tab
  const filteredNotifications = notifications.filter((notification) => {
    if (currentTab === 'unread') return !notification.is_read;
    return true;
  });

  const allCount = notifications.length;
  const readCount = notifications.filter((n) => n.is_read).length;

  const TABS = [
    { value: 'all', label: 'Todas', count: allCount },
    { value: 'unread', label: 'Nao lidas', count: unreadCount },
    { value: 'read', label: 'Lidas', count: readCount },
  ];

  const getNotificationIcon = (type: NotificationType) =>
    NOTIFICATION_ICONS[type] || NOTIFICATION_ICONS.general;

  const renderHead = () => (
    <Box
      sx={{
        py: 2,
        pr: 1,
        pl: 2.5,
        minHeight: 68,
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <Typography variant="h6" sx={{ flexGrow: 1 }}>
        Notificacoes
      </Typography>

      {!!unreadCount && (
        <Tooltip title="Marcar todas como lidas">
          <IconButton color="primary" onClick={handleMarkAllAsRead}>
            <Iconify icon="eva:done-all-fill" />
          </IconButton>
        </Tooltip>
      )}

      <IconButton onClick={onClose} sx={{ display: { xs: 'inline-flex', sm: 'none' } }}>
        <Iconify icon="mingcute:close-line" />
      </IconButton>

      <Tooltip title="Configuracoes">
        <IconButton onClick={() => router.push('/dashboard/settings/notifications')}>
          <Iconify icon="solar:settings-bold-duotone" />
        </IconButton>
      </Tooltip>
    </Box>
  );

  const renderTabs = () => (
    <Tabs variant="fullWidth" value={currentTab} onChange={handleChangeTab} indicatorColor="primary">
      {TABS.map((tab) => (
        <Tab
          key={tab.value}
          iconPosition="end"
          value={tab.value}
          label={tab.label}
          icon={
            <Label
              variant={((tab.value === 'all' || tab.value === currentTab) && 'filled') || 'soft'}
              color={
                (tab.value === 'unread' && 'info') ||
                (tab.value === 'read' && 'success') ||
                'default'
              }
            >
              {tab.count}
            </Label>
          }
        />
      ))}
    </Tabs>
  );

  const renderLoading = () => (
    <Stack spacing={1} sx={{ p: 2 }}>
      {[...Array(5)].map((_, index) => (
        <Box key={index} sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
          <Skeleton variant="circular" width={40} height={40} />
          <Box sx={{ flex: 1 }}>
            <Skeleton variant="text" width="80%" />
            <Skeleton variant="text" width="60%" />
          </Box>
        </Box>
      ))}
    </Stack>
  );

  const renderEmpty = () => (
    <Box sx={{ py: 8, textAlign: 'center' }}>
      <Iconify
        icon="solar:bell-off-bold"
        width={64}
        sx={{ color: 'text.disabled', mb: 2 }}
      />
      <Typography variant="h6" color="text.secondary">
        Nenhuma notificacao
      </Typography>
      <Typography variant="body2" color="text.disabled" sx={{ mt: 1 }}>
        Voce nao tem notificacoes no momento
      </Typography>
    </Box>
  );

  const renderList = () => {
    const displayNotifications = currentTab === 'read'
      ? notifications.filter((n) => n.is_read)
      : filteredNotifications;

    if (loading) return renderLoading();
    if (displayNotifications.length === 0) return renderEmpty();

    return (
      <Scrollbar sx={{ maxHeight: 'calc(100vh - 280px)' }}>
        <Box component="ul" sx={{ p: 0, m: 0, listStyle: 'none' }}>
          {displayNotifications.map((notification) => {
            const iconConfig = getNotificationIcon(notification.type);

            return (
              <Box component="li" key={notification.id} sx={{ display: 'flex' }}>
                <ListItemButton
                  onClick={() => handleNotificationClick(notification)}
                  sx={{
                    py: 2,
                    px: 2.5,
                    alignItems: 'flex-start',
                    borderBottom: (theme) => `dashed 1px ${theme.vars.palette.divider}`,
                    bgcolor: notification.is_read ? 'transparent' : 'action.hover',
                    '&:hover': {
                      bgcolor: 'action.selected',
                    },
                  }}
                >
                  {/* Unread badge */}
                  {!notification.is_read && (
                    <Box
                      sx={{
                        top: 26,
                        width: 8,
                        height: 8,
                        right: 20,
                        borderRadius: '50%',
                        bgcolor: 'info.main',
                        position: 'absolute',
                      }}
                    />
                  )}

                  {/* Avatar/Icon */}
                  <Avatar
                    sx={{
                      width: 40,
                      height: 40,
                      mr: 2,
                      bgcolor: (theme) =>
                        alpha(
                          (theme.palette as any)[iconConfig.color]?.main || theme.palette.grey[500],
                          0.16
                        ),
                      color: iconConfig.color === 'default' ? 'text.secondary' : `${iconConfig.color}.main`,
                    }}
                  >
                    <Iconify icon={iconConfig.icon as any} width={22} />
                  </Avatar>

                  {/* Content */}
                  <Box sx={{ minWidth: 0, flex: '1 1 auto' }}>
                    <ListItemText
                      primary={notification.title}
                      secondary={
                        <>
                          {notification.message}
                          <Box
                            component="span"
                            sx={{
                              display: 'block',
                              mt: 0.5,
                              typography: 'caption',
                              color: 'text.disabled',
                            }}
                          >
                            {fToNow(notification.created_at)}
                          </Box>
                        </>
                      }
                      slotProps={{
                        primary: {
                          sx: {
                            mb: 0.5,
                            fontWeight: notification.is_read ? 400 : 600,
                          },
                        },
                        secondary: {
                          sx: {
                            color: 'text.secondary',
                          },
                        },
                      }}
                    />
                  </Box>
                </ListItemButton>
              </Box>
            );
          })}
        </Box>
      </Scrollbar>
    );
  };

  return (
    <>
      <IconButton
        component={m.button}
        whileTap={varTap(0.96)}
        whileHover={varHover(1.04)}
        transition={transitionTap()}
        aria-label="Botao de notificacoes"
        onClick={onOpen}
        sx={sx}
        {...other}
      >
        <Badge badgeContent={unreadCount} color="error">
          <Iconify width={24} icon="solar:bell-bing-bold-duotone" />
        </Badge>
      </IconButton>

      <Drawer
        open={open}
        onClose={onClose}
        anchor="right"
        slotProps={{
          backdrop: { invisible: true },
          paper: { sx: { width: 1, maxWidth: 420 } },
        }}
      >
        {renderHead()}
        {renderTabs()}
        {renderList()}

        <Box sx={{ p: 1 }}>
          <Button
            fullWidth
            size="large"
            onClick={() => {
              router.push(paths.dashboard.activities.root);
              onClose();
            }}
          >
            Ver todas as atividades
          </Button>
        </Box>
      </Drawer>
    </>
  );
}
