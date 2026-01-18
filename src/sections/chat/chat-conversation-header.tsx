'use client';

import type { ChatStatus, ChatPriority, ChatConversationWithRelations } from 'src/types/chat';

import { useState, useEffect, useCallback } from 'react';
import { usePopover, useBoolean } from 'minimal-shared/hooks';

import Box from '@mui/material/Box';
import List from '@mui/material/List';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import Select from '@mui/material/Select';
import Dialog from '@mui/material/Dialog';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import FormControl from '@mui/material/FormControl';
import DialogTitle from '@mui/material/DialogTitle';
import ListItemText from '@mui/material/ListItemText';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import CircularProgress from '@mui/material/CircularProgress';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { supabase } from 'src/lib/supabase';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { ConfirmDialog } from 'src/components/custom-dialog';
import { CustomPopover } from 'src/components/custom-popover';

// ----------------------------------------------------------------------

type Props = {
  conversation: ChatConversationWithRelations;
  onChangeStatus: (status: ChatStatus) => void;
  onChangePriority: (priority: ChatPriority) => void;
  onAssignUser: (userId: string | null) => void;
};

const CHANNEL_ICONS: Record<string, string> = {
  whatsapp: 'ic:baseline-whatsapp',
  telegram: 'ic:baseline-telegram',
  chat: 'solar:chat-round-dots-bold',
  email: 'solar:letter-bold',
  phone: 'solar:phone-bold',
};

const STATUS_OPTIONS: { value: ChatStatus; label: string; color: 'default' | 'primary' | 'success' | 'error' | 'info' | 'warning' | 'secondary' }[] = [
  { value: 'open', label: 'Aberto', color: 'success' },
  { value: 'pending', label: 'Pendente', color: 'warning' },
  { value: 'resolved', label: 'Resolvido', color: 'info' },
  { value: 'closed', label: 'Fechado', color: 'default' },
];

const PRIORITY_OPTIONS: { value: ChatPriority; label: string; color: 'default' | 'primary' | 'success' | 'error' | 'info' | 'warning' | 'secondary' }[] = [
  { value: 'low', label: 'Baixa', color: 'default' },
  { value: 'medium', label: 'Média', color: 'info' },
  { value: 'high', label: 'Alta', color: 'warning' },
  { value: 'urgent', label: 'Urgente', color: 'error' },
];

type TeamMember = {
  id: string;
  user_id: string;
  user: {
    id: string;
    email: string;
    display_name?: string;
    avatar_url?: string;
  };
};

export function ChatConversationHeader({
  conversation,
  onChangeStatus,
  onChangePriority,
  onAssignUser,
}: Props) {
  const router = useRouter();
  const popover = usePopover();
  const assignDialog = useBoolean();
  const closeConfirm = useBoolean();

  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(false);

  const displayName = conversation.contact
    ? `${conversation.contact.first_name} ${conversation.contact.last_name || ''}`.trim()
    : conversation.title || 'Sem nome';

  const companyName = conversation.company?.name || '';
  const avatarSrc = conversation.contact?.avatar_url || conversation.company?.logo_url;
  const avatarInitial = displayName.charAt(0).toUpperCase();

  // Fetch team members when assign dialog opens
  useEffect(() => {
    if (assignDialog.value) {
      fetchTeamMembers();
    }
  }, [assignDialog.value]);

  const fetchTeamMembers = async () => {
    try {
      setLoadingMembers(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Get user's organization
      const { data: memberData } = await supabase
        .from('organization_members')
        .select('organization_id')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .single();

      if (!memberData) return;

      // Get all active members of the organization
      const { data: members } = await supabase
        .from('organization_members')
        .select(`
          id,
          user_id,
          user:users(id, email, display_name, avatar_url)
        `)
        .eq('organization_id', memberData.organization_id)
        .eq('is_active', true);

      setTeamMembers((members as any) || []);
    } catch (error) {
      console.error('Error fetching team members:', error);
    } finally {
      setLoadingMembers(false);
    }
  };

  const handleViewCompany = useCallback(() => {
    if (conversation.company_id) {
      router.push(paths.dashboard.crm.companies.details(conversation.company_id));
    }
  }, [conversation.company_id, router]);

  const handleViewContact = useCallback(() => {
    if (conversation.contact_id) {
      router.push(paths.dashboard.crm.contacts.details(conversation.contact_id));
    }
  }, [conversation.contact_id, router]);

  const handleAssignUser = useCallback((userId: string | null) => {
    onAssignUser(userId);
    assignDialog.onFalse();
  }, [onAssignUser, assignDialog]);

  const handleCloseConversation = useCallback(() => {
    onChangeStatus('closed');
    closeConfirm.onFalse();
  }, [onChangeStatus, closeConfirm]);

  const currentStatus = STATUS_OPTIONS.find((s) => s.value === conversation.status);
  const currentPriority = PRIORITY_OPTIONS.find((p) => p.value === conversation.priority);

  return (
    <Box
      sx={{
        p: 2,
        borderBottom: (theme) => `solid 1px ${theme.palette.divider}`,
        bgcolor: 'background.paper',
      }}
    >
      <Stack direction="row" alignItems="center" spacing={2}>
        {/* Avatar and Info */}
        <Avatar src={avatarSrc || undefined} alt={displayName} sx={{ width: 48, height: 48 }}>
          {avatarInitial}
        </Avatar>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Typography variant="subtitle1" noWrap>
              {displayName}
            </Typography>
            <Iconify
              icon={(CHANNEL_ICONS[conversation.channel || 'chat'] || CHANNEL_ICONS.chat) as any}
              width={18}
              sx={{ color: 'text.secondary' }}
            />
          </Stack>

          {companyName && (
            <Typography variant="body2" color="text.secondary" noWrap>
              {companyName}
            </Typography>
          )}
        </Box>

        {/* Status */}
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <Select
            value={conversation.status}
            onChange={(e) => onChangeStatus(e.target.value as ChatStatus)}
            sx={{ borderRadius: 1 }}
          >
            {STATUS_OPTIONS.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                <Label variant="soft" color={option.color}>
                  {option.label}
                </Label>
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {/* Priority */}
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <Select
            value={conversation.priority || 'low'}
            onChange={(e) => onChangePriority(e.target.value as ChatPriority)}
            sx={{ borderRadius: 1 }}
          >
            {PRIORITY_OPTIONS.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                <Label variant="soft" color={option.color}>
                  {option.label}
                </Label>
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {/* More Options */}
        <IconButton onClick={popover.onOpen}>
          <Iconify icon="eva:more-vertical-fill" />
        </IconButton>
      </Stack>

      <CustomPopover
        open={popover.open}
        anchorEl={popover.anchorEl}
        onClose={popover.onClose}
        slotProps={{ arrow: { placement: 'right-top' } }}
      >
        {conversation.company_id && (
          <MenuItem
            onClick={() => {
              handleViewCompany();
              popover.onClose();
            }}
          >
            <Iconify icon={'solar:buildings-2-bold' as any} />
            Ver Empresa
          </MenuItem>
        )}

        {conversation.contact_id && (
          <MenuItem
            onClick={() => {
              handleViewContact();
              popover.onClose();
            }}
          >
            <Iconify icon={'solar:user-bold' as any} />
            Ver Contato
          </MenuItem>
        )}

        <MenuItem
          onClick={() => {
            assignDialog.onTrue();
            popover.onClose();
          }}
        >
          <Iconify icon="solar:user-rounded-bold" />
          Atribuir a
        </MenuItem>

        <MenuItem
          onClick={() => {
            closeConfirm.onTrue();
            popover.onClose();
          }}
          sx={{ color: 'error.main' }}
        >
          <Iconify icon="solar:check-circle-bold" />
          Fechar Conversa
        </MenuItem>
      </CustomPopover>

      {/* Assign User Dialog */}
      <Dialog open={assignDialog.value} onClose={assignDialog.onFalse} maxWidth="xs" fullWidth>
        <DialogTitle>Atribuir Conversa</DialogTitle>
        <DialogContent>
          {loadingMembers ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
              <CircularProgress />
            </Box>
          ) : (
            <List>
              {/* Option to unassign */}
              <ListItemButton
                onClick={() => handleAssignUser(null)}
                selected={!conversation.assigned_to}
              >
                <ListItemAvatar>
                  <Avatar>
                    <Iconify icon="solar:user-id-bold" />
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary="Sem atribuicao"
                  secondary="Remover atribuicao atual"
                />
              </ListItemButton>

              {teamMembers.map((member) => (
                <ListItemButton
                  key={member.user_id}
                  onClick={() => handleAssignUser(member.user_id)}
                  selected={conversation.assigned_to === member.user_id}
                >
                  <ListItemAvatar>
                    <Avatar src={member.user?.avatar_url || undefined}>
                      {(member.user?.display_name || member.user?.email || '?').charAt(0).toUpperCase()}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={member.user?.display_name || member.user?.email}
                    secondary={member.user?.display_name ? member.user?.email : undefined}
                  />
                  {conversation.assigned_to === member.user_id && (
                    <Iconify icon="solar:check-circle-bold" color="primary.main" />
                  )}
                </ListItemButton>
              ))}
            </List>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={assignDialog.onFalse}>Cancelar</Button>
        </DialogActions>
      </Dialog>

      {/* Close Conversation Confirm */}
      <ConfirmDialog
        open={closeConfirm.value}
        onClose={closeConfirm.onFalse}
        title="Fechar Conversa"
        content="Tem certeza que deseja fechar esta conversa? O contato podera iniciar uma nova conversa a qualquer momento."
        action={
          <Button variant="contained" color="error" onClick={handleCloseConversation}>
            Fechar
          </Button>
        }
      />
    </Box>
  );
}
