'use client';

import 'dayjs/locale/pt-br';

import type { ChatMessageWithRelations } from 'src/types/chat';

import dayjs from 'dayjs';
import { useRef, useEffect } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';

import { Scrollbar } from 'src/components/scrollbar';

import { ChatMessageItem } from './chat-message-item';

// ----------------------------------------------------------------------

dayjs.locale('pt-br');

type Props = {
  messages: ChatMessageWithRelations[];
  loading?: boolean;
  currentUserId?: string | null;
  contactName?: string;
  contactAvatar?: string | null;
};

export function ChatMessageList({
  messages,
  loading = false,
  currentUserId,
  contactName,
  contactAvatar,
}: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new message
  useEffect(() => {
    if (scrollRef.current && messages.length > 0) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Group messages by date
  const groupedMessages = messages.reduce((groups, message) => {
    const date = dayjs(message.created_at).format('YYYY-MM-DD');
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(message);
    return groups;
  }, {} as Record<string, ChatMessageWithRelations[]>);

  const formatDateLabel = (dateString: string) => {
    const date = dayjs(dateString);
    const today = dayjs();
    const yesterday = dayjs().subtract(1, 'day');

    if (date.isSame(today, 'day')) {
      return 'Hoje';
    }
    if (date.isSame(yesterday, 'day')) {
      return 'Ontem';
    }
    return date.format('DD/MM/YYYY');
  };

  if (loading) {
    return (
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: 3,
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (messages.length === 0) {
    return (
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: 3,
        }}
      >
        <Typography variant="body2" color="text.secondary">
          Nenhuma mensagem
        </Typography>
      </Box>
    );
  }

  return (
    <Scrollbar
      sx={{
        flex: 1,
        p: 3,
      }}
      scrollableNodeProps={{
        ref: scrollRef,
      }}
    >
      <Stack spacing={2}>
        {Object.keys(groupedMessages)
          .sort()
          .map((date) => (
            <Box key={date}>
              {/* Date Divider */}
              <Divider sx={{ my: 2 }}>
                <Typography variant="caption" color="text.secondary">
                  {formatDateLabel(date)}
                </Typography>
              </Divider>

              {/* Messages for this date */}
              <Stack spacing={0.5}>
                {groupedMessages[date].map((message, index) => {
                  const isUser = message.sender_type === 'user';
                  const showAvatar = index === 0 ||
                    groupedMessages[date][index - 1]?.sender_type !== message.sender_type;

                  return (
                    <ChatMessageItem
                      key={message.id}
                      message={message}
                      isUser={isUser}
                      showAvatar={showAvatar}
                      contactName={contactName}
                      contactAvatar={contactAvatar}
                    />
                  );
                })}
              </Stack>
            </Box>
          ))}
      </Stack>
    </Scrollbar>
  );
}
