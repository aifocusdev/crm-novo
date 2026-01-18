'use client';

import type {
  ChatStatus,
  ChatPriority,
  ChatConversationInsert,
  ChatMessageWithRelations,
  ChatConversationWithRelations,
} from 'src/types/chat';

import { useBoolean } from 'minimal-shared/hooks';
import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Container from '@mui/material/Container';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';

import { paths } from 'src/routes/paths';

import { messagesApi, conversationsApi } from 'src/services/chat';

import { EmptyContent } from 'src/components/empty-content';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { ChatMessageList } from '../chat-message-list';
import { ChatMessageInput } from '../chat-message-input';
import { ChatConversationList } from '../chat-conversation-list';
import { ChatConversationHeader } from '../chat-conversation-header';
import { ChatNewConversationDialog } from '../chat-new-conversation-dialog';

// ----------------------------------------------------------------------

export function ChatView() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const newConversationDialog = useBoolean();

  const [conversations, setConversations] = useState<ChatConversationWithRelations[]>([]);
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessageWithRelations[]>([]);

  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);

  const [showMessages, setShowMessages] = useState(false);

  const selectedConversation = conversations.find((c) => c.id === selectedConversationId);

  // Load conversations on mount
  useEffect(() => {
    const loadConversations = async () => {
      try {
        setLoadingConversations(true);
        const data = await conversationsApi.list();
        setConversations(data);
      } catch (error) {
        console.error('Error loading conversations:', error);
      } finally {
        setLoadingConversations(false);
      }
    };

    loadConversations();
  }, []);

  // Load messages when conversation is selected
  useEffect(() => {
    if (selectedConversationId) {
      const loadMessages = async () => {
        try {
          setLoadingMessages(true);
          const data = await messagesApi.listByConversation(selectedConversationId);
          setMessages(data);

          // Mark messages as read
          await conversationsApi.markAsRead(selectedConversationId);

          // Update conversation in list
          setConversations((prev) =>
            prev.map((c) =>
              c.id === selectedConversationId ? { ...c, unread_count: 0 } : c
            )
          );
        } catch (error) {
          console.error('Error loading messages:', error);
        } finally {
          setLoadingMessages(false);
        }
      };

      loadMessages();

      // Show messages view on mobile
      if (isMobile) {
        setShowMessages(true);
      }
    }
  }, [selectedConversationId, isMobile]);

  // Subscribe to real-time updates
  useEffect(() => {
    if (!selectedConversationId) return undefined;

    const subscription = messagesApi.subscribeToMessages(selectedConversationId, (payload) => {
      if (payload.eventType === 'INSERT') {
        setMessages((prev) => [...prev, payload.new as ChatMessageWithRelations]);
      } else if (payload.eventType === 'UPDATE') {
        setMessages((prev) =>
          prev.map((m) => (m.id === payload.new.id ? (payload.new as ChatMessageWithRelations) : m))
        );
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [selectedConversationId]);

  // Subscribe to conversation updates
  useEffect(() => {
    const subscription = conversationsApi.subscribeToConversations((payload) => {
      if (payload.eventType === 'INSERT') {
        setConversations((prev) => [payload.new as ChatConversationWithRelations, ...prev]);
      } else if (payload.eventType === 'UPDATE') {
        setConversations((prev) =>
          prev.map((c) =>
            c.id === payload.new.id ? (payload.new as ChatConversationWithRelations) : c
          )
        );
      } else if (payload.eventType === 'DELETE') {
        setConversations((prev) => prev.filter((c) => c.id !== payload.old.id));
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleSelectConversation = useCallback((conversationId: string) => {
    setSelectedConversationId(conversationId);
  }, []);

  const handleSendMessage = useCallback(
    async (content: string) => {
      if (!selectedConversationId) return;

      try {
        await messagesApi.sendMessage(selectedConversationId, content, null, {
          senderType: 'user',
          contentType: 'text',
        });
      } catch (error) {
        console.error('Error sending message:', error);
      }
    },
    [selectedConversationId]
  );

  const handleChangeStatus = useCallback(
    async (status: ChatStatus) => {
      if (!selectedConversationId) return;

      try {
        await conversationsApi.updateStatus(selectedConversationId, status);
      } catch (error) {
        console.error('Error updating status:', error);
      }
    },
    [selectedConversationId]
  );

  const handleChangePriority = useCallback(
    async (priority: ChatPriority) => {
      if (!selectedConversationId) return;

      try {
        await conversationsApi.update(selectedConversationId, { priority });
      } catch (error) {
        console.error('Error updating priority:', error);
      }
    },
    [selectedConversationId]
  );

  const handleAssignUser = useCallback(
    async (userId: string | null) => {
      if (!selectedConversationId) return;

      try {
        await conversationsApi.assignTo(selectedConversationId, userId);
      } catch (error) {
        console.error('Error assigning user:', error);
      }
    },
    [selectedConversationId]
  );

  const handleCreateConversation = useCallback(
    async (conversation: Omit<ChatConversationInsert, 'organization_id'>) => {
      try {
        const newConversation = await conversationsApi.create(conversation);
        setSelectedConversationId(newConversation.id);
      } catch (error) {
        console.error('Error creating conversation:', error);
        throw error;
      }
    },
    []
  );

  const contactName = selectedConversation?.contact
    ? `${selectedConversation.contact.first_name} ${selectedConversation.contact.last_name || ''}`.trim()
    : selectedConversation?.title || 'Contato';

  const contactAvatar = selectedConversation?.contact?.avatar_url;

  return (
    <Container maxWidth="xl">
      <CustomBreadcrumbs
        heading="Chat"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Chat' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <Stack
        direction="row"
        sx={{
          height: { xs: 'calc(100vh - 200px)', md: '600px' },
          borderRadius: 2,
          overflow: 'hidden',
          bgcolor: 'background.paper',
          border: (t) => `solid 1px ${t.palette.divider}`,
        }}
      >
        {/* Conversations List */}
        {(!isMobile || !showMessages) && (
          <ChatConversationList
            conversations={conversations}
            selectedConversationId={selectedConversationId}
            onSelectConversation={handleSelectConversation}
            onNewConversation={newConversationDialog.onTrue}
            loading={loadingConversations}
          />
        )}

        {/* Messages Area */}
        {(!isMobile || showMessages) && (
          <Stack sx={{ flex: 1, minWidth: 0 }}>
            {selectedConversation ? (
              <>
                {/* Header */}
                <ChatConversationHeader
                  conversation={selectedConversation}
                  onChangeStatus={handleChangeStatus}
                  onChangePriority={handleChangePriority}
                  onAssignUser={handleAssignUser}
                />

                {/* Messages */}
                <ChatMessageList
                  messages={messages}
                  loading={loadingMessages}
                  contactName={contactName}
                  contactAvatar={contactAvatar}
                />

                {/* Input */}
                <ChatMessageInput onSendMessage={handleSendMessage} />
              </>
            ) : (
              <Box
                sx={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <EmptyContent
                  title="Selecione uma conversa"
                  description="Escolha uma conversa da lista ou crie uma nova"
                />
              </Box>
            )}
          </Stack>
        )}
      </Stack>

      {/* New Conversation Dialog */}
      <ChatNewConversationDialog
        open={newConversationDialog.value}
        onClose={newConversationDialog.onFalse}
        onCreate={handleCreateConversation}
      />
    </Container>
  );
}
