'use client';

import type { Notification, NotificationType } from 'src/services/notifications';

import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Badge from '@mui/material/Badge';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Avatar from '@mui/material/Avatar';
import Tooltip from '@mui/material/Tooltip';
import Divider from '@mui/material/Divider';
import Popover from '@mui/material/Popover';
import { alpha } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import ListItemButton from '@mui/material/ListItemButton';
import CircularProgress from '@mui/material/CircularProgress';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { fToNow } from 'src/utils/format-time';

import { notificationsService } from 'src/services/notifications';

import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';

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
  general: { icon: 'solar:bell-bing-bold', color: 'default' },
};

// ----------------------------------------------------------------------

export function NotificationsPopover() {
  const router = useRouter();
  const { user } = useAuthContext();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  const open = Boolean(anchorEl);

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
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();

    // Subscribe to real-time notifications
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

  const handleOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleMarkAsRead = async (id: string) => {
    await notificationsService.markAsRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
  };

  const handleMarkAllAsRead = async () => {
    await notificationsService.markAllAsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setUnreadCount(0);
  };

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.is_read) {
      handleMarkAsRead(notification.id);
    }

    // Navigate based on notification type
    const data = notification.data as Record<string, any> | null;
    if (data) {
      if (data.taskId) {
        router.push(paths.dashboard.tasks.details(data.taskId));
      } else if (data.proposalId) {
        router.push(paths.dashboard.proposals.details(data.proposalId));
      } else if (data.contractId) {
        router.push(paths.dashboard.contracts.details(data.contractId));
      } else if (data.conversationId) {
        router.push(paths.dashboard.chat.root);
      }
    }

    handleClose();
  };

  const getNotificationIcon = (type: NotificationType) => NOTIFICATION_ICONS[type] || NOTIFICATION_ICONS.general;

  return (
    <>
      <Tooltip title="Notificacoes">
        <IconButton onClick={handleOpen} color={open ? 'primary' : 'default'}>
          <Badge badgeContent={unreadCount} color="error">
            <Iconify icon="solar:bell-bing-bold" width={24} />
          </Badge>
        </IconButton>
      </Tooltip>

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            sx: { width: 380, maxHeight: 480 },
          },
        }}
      >
        <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="h6">Notificacoes</Typography>
          {unreadCount > 0 && (
            <Button size="small" onClick={handleMarkAllAsRead}>
              Marcar todas como lidas
            </Button>
          )}
        </Box>

        <Divider />

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
            <CircularProgress size={24} />
          </Box>
        ) : notifications.length === 0 ? (
          <Box sx={{ py: 5, textAlign: 'center' }}>
            <Iconify icon="solar:bell-off-bold" width={48} sx={{ color: 'text.disabled', mb: 1 }} />
            <Typography variant="body2" color="text.secondary">
              Nenhuma notificacao
            </Typography>
          </Box>
        ) : (
          <Scrollbar sx={{ maxHeight: 340 }}>
            <Stack>
              {notifications.map((notification) => {
                const iconConfig = getNotificationIcon(notification.type);

                return (
                  <ListItemButton
                    key={notification.id}
                    onClick={() => handleNotificationClick(notification)}
                    sx={{
                      py: 1.5,
                      px: 2,
                      bgcolor: notification.is_read ? 'transparent' : 'action.hover',
                      '&:hover': {
                        bgcolor: 'action.selected',
                      },
                    }}
                  >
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
                        color: `${iconConfig.color}.main`,
                      }}
                    >
                      <Iconify icon={iconConfig.icon as any} width={22} />
                    </Avatar>

                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography
                        variant="subtitle2"
                        noWrap
                        sx={{ fontWeight: notification.is_read ? 400 : 600 }}
                      >
                        {notification.title}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                        }}
                      >
                        {notification.message}
                      </Typography>
                      <Typography variant="caption" color="text.disabled">
                        {fToNow(notification.created_at)}
                      </Typography>
                    </Box>

                    {!notification.is_read && (
                      <Box
                        sx={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          bgcolor: 'primary.main',
                          ml: 1,
                        }}
                      />
                    )}
                  </ListItemButton>
                );
              })}
            </Stack>
          </Scrollbar>
        )}

        <Divider />

        <Box sx={{ p: 1 }}>
          <Button fullWidth onClick={handleClose}>
            Ver Todas
          </Button>
        </Box>
      </Popover>
    </>
  );
}
