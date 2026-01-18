'use client';

import type { ChatStatus, ChatConversationWithRelations } from 'src/types/chat';

import { useState, useCallback } from 'react';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import InputAdornment from '@mui/material/InputAdornment';
import CircularProgress from '@mui/material/CircularProgress';

import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';

import { ChatConversationItem } from './chat-conversation-item';

// ----------------------------------------------------------------------

type Props = {
  conversations: ChatConversationWithRelations[];
  selectedConversationId: string | null;
  onSelectConversation: (conversationId: string) => void;
  onNewConversation: () => void;
  loading?: boolean;
};

type TabValue = 'all' | ChatStatus;

export function ChatConversationList({
  conversations,
  selectedConversationId,
  onSelectConversation,
  onNewConversation,
  loading = false,
}: Props) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<TabValue>('all');

  const handleSearch = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
  }, []);

  const handleStatusFilterChange = useCallback((_event: React.SyntheticEvent, newValue: TabValue) => {
    setStatusFilter(newValue);
  }, []);

  // Filter conversations
  const filteredConversations = conversations.filter((conversation) => {
    // Status filter
    if (statusFilter !== 'all' && conversation.status !== statusFilter) {
      return false;
    }

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const contactName = conversation.contact
        ? `${conversation.contact.first_name} ${conversation.contact.last_name || ''}`.toLowerCase()
        : conversation.title?.toLowerCase() || '';
      const companyName = conversation.company?.name?.toLowerCase() || '';
      const subject = conversation.title?.toLowerCase() || '';
      const lastMessage = conversation.last_message?.content?.toLowerCase() || '';

      return (
        contactName.includes(query) ||
        companyName.includes(query) ||
        subject.includes(query) ||
        lastMessage.includes(query)
      );
    }

    return true;
  });

  // Count by status
  const statusCounts = {
    all: conversations.length,
    open: conversations.filter((c) => c.status === 'open').length,
    pending: conversations.filter((c) => c.status === 'pending').length,
    resolved: conversations.filter((c) => c.status === 'resolved').length,
    closed: conversations.filter((c) => c.status === 'closed').length,
  };

  return (
    <Stack
      sx={{
        width: 360,
        flexShrink: 0,
        borderRight: (theme) => `solid 1px ${theme.palette.divider}`,
        height: '100%',
      }}
    >
      {/* Header */}
      <Box sx={{ p: 2.5, pb: 2 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
          <Typography variant="h6">Conversas</Typography>
          <Button
            size="small"
            variant="contained"
            startIcon={<Iconify icon="mingcute:add-line" />}
            onClick={onNewConversation}
          >
            Nova
          </Button>
        </Stack>

        {/* Search */}
        <TextField
          fullWidth
          size="small"
          value={searchQuery}
          onChange={handleSearch}
          placeholder="Buscar conversas..."
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Iconify icon="eva:search-fill" sx={{ color: 'text.disabled' }} />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      {/* Status Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 2.5 }}>
        <Tabs
          value={statusFilter}
          onChange={handleStatusFilterChange}
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
        >
          <Tab label={`Todos (${statusCounts.all})`} value="all" />
          <Tab label={`Abertos (${statusCounts.open})`} value="open" />
          <Tab label={`Pendentes (${statusCounts.pending})`} value="pending" />
          <Tab label={`Resolvidos (${statusCounts.resolved})`} value="resolved" />
        </Tabs>
      </Box>

      {/* Conversation List */}
      <Scrollbar sx={{ flex: 1 }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : filteredConversations.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 4, px: 2 }}>
            <Typography variant="body2" color="text.secondary">
              {searchQuery ? 'Nenhuma conversa encontrada' : 'Nenhuma conversa'}
            </Typography>
          </Box>
        ) : (
          <Stack spacing={0.5} sx={{ p: 1 }}>
            {filteredConversations.map((conversation) => (
              <ChatConversationItem
                key={conversation.id}
                conversation={conversation}
                selected={conversation.id === selectedConversationId}
                onClick={() => onSelectConversation(conversation.id)}
              />
            ))}
          </Stack>
        )}
      </Scrollbar>
    </Stack>
  );
}
