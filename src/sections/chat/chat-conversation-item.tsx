'use client';

import 'dayjs/locale/pt-br';

import type { ChatConversationWithRelations } from 'src/types/chat';

import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

import Stack from '@mui/material/Stack';
import Badge from '@mui/material/Badge';
import Avatar from '@mui/material/Avatar';
import Typography from '@mui/material/Typography';
import ListItemButton from '@mui/material/ListItemButton';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

dayjs.extend(relativeTime);
dayjs.locale('pt-br');

type Props = {
  conversation: ChatConversationWithRelations;
  selected: boolean;
  onClick: () => void;
};

const CHANNEL_ICONS: Record<string, string> = {
  whatsapp: 'ic:baseline-whatsapp',
  telegram: 'ic:baseline-telegram',
  chat: 'solar:chat-round-dots-bold',
  email: 'solar:letter-bold',
  phone: 'solar:phone-bold',
};

const STATUS_COLORS: Record<string, 'default' | 'primary' | 'success' | 'error' | 'info' | 'warning' | 'secondary'> = {
  open: 'success',
  pending: 'warning',
  resolved: 'info',
  closed: 'default',
};

const PRIORITY_COLORS: Record<string, 'default' | 'primary' | 'success' | 'error' | 'info' | 'warning' | 'secondary'> = {
  low: 'default',
  medium: 'info',
  high: 'warning',
  urgent: 'error',
};

export function ChatConversationItem({ conversation, selected, onClick }: Props) {
  const displayName = conversation.contact
    ? `${conversation.contact.first_name} ${conversation.contact.last_name || ''}`.trim()
    : conversation.title || 'Sem nome';

  const companyName = conversation.company?.name || '';

  const avatarSrc = conversation.contact?.avatar_url || conversation.company?.logo_url;
  const avatarInitial = displayName.charAt(0).toUpperCase();

  const lastMessagePreview = conversation.last_message?.content || 'Nenhuma mensagem';
  const lastMessageTime = conversation.updated_at
    ? dayjs(conversation.updated_at).fromNow()
    : '';

  const hasUnread = (conversation.unread_count || 0) > 0;

  return (
    <ListItemButton
      onClick={onClick}
      sx={{
        py: 1.5,
        px: 2.5,
        gap: 2,
        borderRadius: 1,
        ...(selected && {
          bgcolor: 'action.selected',
        }),
      }}
    >
      <Badge
        color="error"
        variant="dot"
        invisible={!hasUnread}
        anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
      >
        <Avatar src={avatarSrc || undefined} alt={displayName} sx={{ width: 48, height: 48 }}>
          {avatarInitial}
        </Avatar>
      </Badge>

      <Stack spacing={0.5} sx={{ flex: 1, minWidth: 0 }}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <Typography variant="subtitle2" noWrap sx={{ flex: 1 }}>
            {displayName}
          </Typography>
          {lastMessageTime && (
            <Typography variant="caption" color="text.secondary" sx={{ flexShrink: 0 }}>
              {lastMessageTime}
            </Typography>
          )}
        </Stack>

        {companyName && (
          <Typography variant="caption" color="text.secondary" noWrap>
            {companyName}
          </Typography>
        )}

        <Typography
          variant="body2"
          color="text.secondary"
          noWrap
          sx={{
            ...(hasUnread && {
              fontWeight: 600,
              color: 'text.primary',
            }),
          }}
        >
          {lastMessagePreview}
        </Typography>

        <Stack direction="row" spacing={0.5} alignItems="center" flexWrap="wrap" gap={0.5}>
          <Iconify
            icon={(CHANNEL_ICONS[conversation.channel || 'chat'] || CHANNEL_ICONS.chat) as any}
            width={16}
            sx={{ color: 'text.disabled' }}
          />

          <Label variant="soft" color={STATUS_COLORS[conversation.status || 'open'] || 'default'} sx={{ height: 20 }}>
            {conversation.status === 'open' && 'Aberto'}
            {conversation.status === 'pending' && 'Pendente'}
            {conversation.status === 'resolved' && 'Resolvido'}
            {conversation.status === 'closed' && 'Fechado'}
          </Label>

          {conversation.priority && conversation.priority !== 'low' && (
            <Label variant="soft" color={PRIORITY_COLORS[conversation.priority] || 'default'} sx={{ height: 20 }}>
              {conversation.priority === 'urgent' && 'Urgente'}
              {conversation.priority === 'high' && 'Alta'}
              {conversation.priority === 'medium' && 'Média'}
            </Label>
          )}

          {hasUnread && (
            <Badge
              badgeContent={conversation.unread_count}
              color="error"
              sx={{
                '& .MuiBadge-badge': {
                  position: 'static',
                  transform: 'none',
                },
              }}
            />
          )}
        </Stack>
      </Stack>
    </ListItemButton>
  );
}
