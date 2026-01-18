'use client';

import type { Company , Contact } from 'src/types/crm';
import type { ChatChannel, ChatPriority, ChatConversationInsert } from 'src/types/chat';

import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import InputLabel from '@mui/material/InputLabel';
import DialogTitle from '@mui/material/DialogTitle';
import FormControl from '@mui/material/FormControl';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import CircularProgress from '@mui/material/CircularProgress';

import { contactsApi , companiesApi } from 'src/services/crm';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

type Props = {
  open: boolean;
  onClose: () => void;
  onCreate: (conversation: Omit<ChatConversationInsert, 'organization_id'>) => Promise<void>;
};

const CHANNEL_OPTIONS: { value: ChatChannel; label: string; icon: string }[] = [
  { value: 'whatsapp', label: 'WhatsApp', icon: 'ic:baseline-whatsapp' },
  { value: 'telegram', label: 'Telegram', icon: 'ic:baseline-telegram' },
  { value: 'chat', label: 'Chat', icon: 'solar:chat-round-dots-bold' },
  { value: 'email', label: 'Email', icon: 'solar:letter-bold' },
  { value: 'phone', label: 'Telefone', icon: 'solar:phone-bold' },
];

const PRIORITY_OPTIONS: { value: ChatPriority; label: string }[] = [
  { value: 'low', label: 'Baixa' },
  { value: 'medium', label: 'Média' },
  { value: 'high', label: 'Alta' },
  { value: 'urgent', label: 'Urgente' },
];

export function ChatNewConversationDialog({ open, onClose, onCreate }: Props) {
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  const [companies, setCompanies] = useState<Company[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [filteredContacts, setFilteredContacts] = useState<Contact[]>([]);

  const [formData, setFormData] = useState({
    company_id: '',
    contact_id: '',
    channel: 'whatsapp' as ChatChannel,
    channel_identifier: '',
    priority: 'medium' as ChatPriority,
    subject: '',
  });

  // Load companies and contacts
  useEffect(() => {
    if (open) {
      setLoadingData(true);
      Promise.all([companiesApi.list(), contactsApi.list()])
        .then(([companiesData, contactsData]) => {
          setCompanies(companiesData);
          setContacts(contactsData);
        })
        .catch((error) => {
          console.error('Error loading data:', error);
        })
        .finally(() => {
          setLoadingData(false);
        });
    }
  }, [open]);

  // Filter contacts by selected company
  useEffect(() => {
    if (formData.company_id) {
      const filtered = contacts.filter((c) => c.company_id === formData.company_id);
      setFilteredContacts(filtered);
      // Reset contact if not in filtered list
      if (formData.contact_id && !filtered.find((c) => c.id === formData.contact_id)) {
        setFormData((prev) => ({ ...prev, contact_id: '' }));
      }
    } else {
      setFilteredContacts([]);
      setFormData((prev) => ({ ...prev, contact_id: '' }));
    }
  }, [formData.company_id, contacts, formData.contact_id]);

  const handleChange = useCallback((field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!formData.company_id || !formData.contact_id || !formData.channel_identifier) {
      return;
    }

    setLoading(true);
    try {
      const selectedContact = contacts.find((c) => c.id === formData.contact_id);
      const contactName = selectedContact
        ? `${selectedContact.first_name} ${selectedContact.last_name || ''}`.trim()
        : '';

      await onCreate({
        company_id: formData.company_id,
        contact_id: formData.contact_id,
        channel: formData.channel,
        channel_identifier: formData.channel_identifier,
        priority: formData.priority,
        title: formData.subject || `Conversa com ${contactName}`,
        status: 'open',
      });

      // Reset form
      setFormData({
        company_id: '',
        contact_id: '',
        channel: 'whatsapp',
        channel_identifier: '',
        priority: 'medium',
        subject: '',
      });

      onClose();
    } catch (error) {
      console.error('Error creating conversation:', error);
    } finally {
      setLoading(false);
    }
  }, [formData, contacts, onCreate, onClose]);

  const getChannelIdentifierLabel = () => {
    switch (formData.channel) {
      case 'whatsapp':
      case 'telegram':
      case 'phone':
        return 'Telefone';
      case 'email':
        return 'Email';
      default:
        return 'Identificador';
    }
  };

  const getChannelIdentifierPlaceholder = () => {
    switch (formData.channel) {
      case 'whatsapp':
      case 'telegram':
        return '+55 11 99999-9999';
      case 'phone':
        return '+55 11 3333-3333';
      case 'email':
        return 'contato@exemplo.com';
      default:
        return 'Digite o identificador';
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Nova Conversa</DialogTitle>

      <DialogContent>
        {loadingData ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Stack spacing={3} sx={{ pt: 1 }}>
            {/* Company */}
            <FormControl fullWidth>
              <InputLabel>Empresa *</InputLabel>
              <Select
                value={formData.company_id}
                onChange={(e) => handleChange('company_id', e.target.value)}
                label="Empresa *"
              >
                {companies.map((company) => (
                  <MenuItem key={company.id} value={company.id}>
                    {company.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Contact */}
            <FormControl fullWidth disabled={!formData.company_id}>
              <InputLabel>Contato *</InputLabel>
              <Select
                value={formData.contact_id}
                onChange={(e) => handleChange('contact_id', e.target.value)}
                label="Contato *"
              >
                {filteredContacts.map((contact) => (
                  <MenuItem key={contact.id} value={contact.id}>
                    {contact.first_name} {contact.last_name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Channel */}
            <FormControl fullWidth>
              <InputLabel>Canal *</InputLabel>
              <Select
                value={formData.channel}
                onChange={(e) => handleChange('channel', e.target.value)}
                label="Canal *"
              >
                {CHANNEL_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Iconify icon={option.icon as any} width={20} />
                      <span>{option.label}</span>
                    </Stack>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Channel Identifier */}
            <TextField
              fullWidth
              label={`${getChannelIdentifierLabel()} *`}
              value={formData.channel_identifier}
              onChange={(e) => handleChange('channel_identifier', e.target.value)}
              placeholder={getChannelIdentifierPlaceholder()}
            />

            {/* Priority */}
            <FormControl fullWidth>
              <InputLabel>Prioridade</InputLabel>
              <Select
                value={formData.priority}
                onChange={(e) => handleChange('priority', e.target.value)}
                label="Prioridade"
              >
                {PRIORITY_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Subject */}
            <TextField
              fullWidth
              label="Assunto (opcional)"
              value={formData.subject}
              onChange={(e) => handleChange('subject', e.target.value)}
              placeholder="Digite o assunto da conversa"
            />
          </Stack>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={loading || loadingData || !formData.company_id || !formData.contact_id || !formData.channel_identifier}
          startIcon={loading ? <CircularProgress size={20} /> : <Iconify icon="mingcute:add-line" />}
        >
          Criar Conversa
        </Button>
      </DialogActions>
    </Dialog>
  );
}
