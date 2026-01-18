'use client';

import 'dayjs/locale/pt-br';

import type { ChatMessageWithRelations } from 'src/types/chat';

import dayjs from 'dayjs';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import Avatar from '@mui/material/Avatar';
import Typography from '@mui/material/Typography';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

dayjs.locale('pt-br');

type Props = {
  message: ChatMessageWithRelations;
  isUser: boolean;
  showAvatar?: boolean;
  contactName?: string;
  contactAvatar?: string | null;
};

export function ChatMessageItem({
  message,
  isUser,
  showAvatar = true,
  contactName,
  contactAvatar,
}: Props) {
  const isRead = message.is_read;
  const hasAttachments = message.attachments && Array.isArray(message.attachments) && message.attachments.length > 0;
  const hasQuotedMessage = !!message.quoted_message;

  const messageTime = dayjs(message.created_at).format('HH:mm');

  return (
    <Stack
      direction="row"
      justifyContent={isUser ? 'flex-end' : 'flex-start'}
      spacing={1}
      sx={{ mb: 1.5 }}
    >
      {!isUser && showAvatar && (
        <Avatar
          src={contactAvatar || undefined}
          alt={contactName}
          sx={{ width: 32, height: 32 }}
        >
          {contactName?.charAt(0).toUpperCase()}
        </Avatar>
      )}

      <Stack spacing={0.5} sx={{ maxWidth: { xs: '75%', md: '60%' } }}>
        {/* Quoted Message */}
        {hasQuotedMessage && message.quoted_message && (
          <Paper
            variant="outlined"
            sx={{
              p: 1,
              borderLeft: 3,
              borderColor: 'primary.main',
              bgcolor: 'action.hover',
              mb: 0.5,
            }}
          >
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
              Resposta para:
            </Typography>
            <Typography variant="body2" color="text.secondary" noWrap>
              {message.quoted_message.content}
            </Typography>
          </Paper>
        )}

        {/* Message Bubble */}
        <Paper
          sx={{
            p: 1.5,
            ...(isUser
              ? {
                  bgcolor: 'primary.main',
                  color: 'primary.contrastText',
                }
              : {
                  bgcolor: 'background.neutral',
                }),
            borderRadius: 1.5,
            ...(isUser
              ? {
                  borderBottomRightRadius: 4,
                }
              : {
                  borderBottomLeftRadius: 4,
                }),
          }}
        >
          {/* Message Content */}
          <Typography
            variant="body2"
            sx={{
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
            }}
          >
            {message.content}
          </Typography>

          {/* Attachments */}
          {hasAttachments && message.attachments && (
            <Stack spacing={0.5} sx={{ mt: 1 }}>
              {(message.attachments as any[]).map((attachment: any, index: number) => (
                <Chip
                  key={index}
                  icon={<Iconify icon={'solar:paperclip-bold' as any} width={16} />}
                  label={attachment.name || 'Anexo'}
                  size="small"
                  sx={{
                    ...(isUser
                      ? {
                          bgcolor: 'primary.dark',
                          color: 'primary.contrastText',
                          '& .MuiChip-icon': {
                            color: 'inherit',
                          },
                        }
                      : {}),
                  }}
                />
              ))}
            </Stack>
          )}

          {/* Time and Read Status */}
          <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mt: 0.5 }}>
            <Typography
              variant="caption"
              sx={{
                ...(isUser
                  ? {
                      color: 'primary.contrastText',
                      opacity: 0.72,
                    }
                  : {
                      color: 'text.secondary',
                    }),
              }}
            >
              {messageTime}
            </Typography>

            {isUser && (
              <Iconify
                icon={isRead ? 'eva:done-all-fill' : 'eva:checkmark-fill'}
                width={16}
                sx={{
                  color: isRead ? 'info.light' : 'primary.contrastText',
                  opacity: isRead ? 1 : 0.72,
                }}
              />
            )}
          </Stack>
        </Paper>
      </Stack>

      {isUser && showAvatar && (
        <Box sx={{ width: 32 }} /> // Spacer for alignment
      )}
    </Stack>
  );
}
