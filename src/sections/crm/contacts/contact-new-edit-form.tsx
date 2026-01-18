'use client';

import type { Contact, Company } from 'src/types/crm';

import { z as zod } from 'zod';
import { useForm } from 'react-hook-form';
import { useMemo, useState, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { contactsApi, companiesApi } from 'src/services/crm';

import { toast } from 'src/components/snackbar';
import { Form, Field } from 'src/components/hook-form';

// ----------------------------------------------------------------------

export type ContactNewEditFormProps = {
  currentContact?: Contact;
};

export const ContactSchema = zod.object({
  first_name: zod.string().min(1, { message: 'Nome é obrigatório!' }),
  last_name: zod.string().optional(),
  email: zod.string().email({ message: 'Email inválido!' }).optional().or(zod.literal('')),
  phone: zod.string().optional(),
  mobile: zod.string().optional(),
  job_title: zod.string().optional(),
  department: zod.string().optional(),
  company_id: zod.string().optional(),
  is_decision_maker: zod.boolean().optional(),
  linkedin_url: zod.string().url({ message: 'URL inválida!' }).optional().or(zod.literal('')),
  facebook_url: zod.string().url({ message: 'URL inválida!' }).optional().or(zod.literal('')),
  instagram_url: zod.string().url({ message: 'URL inválida!' }).optional().or(zod.literal('')),
  whatsapp: zod.string().optional(),
  notes: zod.string().optional(),
  status: zod.enum(['active', 'inactive', 'bounced']).optional(),
});

export type ContactSchemaType = zod.infer<typeof ContactSchema>;

// ----------------------------------------------------------------------

export function ContactNewEditForm({ currentContact }: ContactNewEditFormProps) {
  const router = useRouter();
  const [companies, setCompanies] = useState<Company[]>([]);

  const defaultValues = useMemo(
    () => ({
      first_name: currentContact?.first_name || '',
      last_name: currentContact?.last_name || '',
      email: currentContact?.email || '',
      phone: currentContact?.phone || '',
      mobile: currentContact?.mobile || '',
      job_title: currentContact?.job_title || '',
      department: currentContact?.department || '',
      company_id: currentContact?.company_id || '',
      is_decision_maker: currentContact?.is_decision_maker || false,
      linkedin_url: currentContact?.linkedin_url || '',
      facebook_url: currentContact?.facebook_url || '',
      instagram_url: currentContact?.instagram_url || '',
      whatsapp: currentContact?.whatsapp || '',
      notes: currentContact?.notes || '',
      status: (currentContact?.status as 'active' | 'inactive' | 'bounced') || 'active',
    }),
    [currentContact]
  );

  const methods = useForm<ContactSchemaType>({
    mode: 'all',
    resolver: zodResolver(ContactSchema),
    defaultValues,
  });

  const {
    reset,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  useEffect(() => {
    if (currentContact) {
      reset(defaultValues);
    }
  }, [currentContact, defaultValues, reset]);

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const data = await companiesApi.list();
        setCompanies(data);
      } catch (error) {
        console.error('Error fetching companies:', error);
      }
    };
    fetchCompanies();
  }, []);

  const onSubmit = handleSubmit(async (data) => {
    try {
      if (currentContact) {
        await contactsApi.update(currentContact.id, data as any);
        toast.success('Contato atualizado com sucesso!');
      } else {
        await contactsApi.create(data as any);
        toast.success('Contato criado com sucesso!');
      }
      router.push(paths.dashboard.crm.contacts.root);
    } catch (error) {
      console.error(error);
      toast.error('Erro ao salvar contato!');
    }
  });

  const renderDetails = (
    <Card>
      <Stack spacing={3} sx={{ p: 3 }}>
        <Typography variant="h6">Informações Básicas</Typography>

        <Box
          columnGap={2}
          rowGap={3}
          display="grid"
          gridTemplateColumns={{ xs: 'repeat(1, 1fr)', md: 'repeat(2, 1fr)' }}
        >
          <Field.Text name="first_name" label="Nome *" />
          <Field.Text name="last_name" label="Sobrenome" />
          <Field.Text name="job_title" label="Cargo" />
          <Field.Text name="department" label="Departamento" />
          <Field.Select
            name="company_id"
            label="Empresa"
            slotProps={{
              select: { native: true },
            }}
          >
            <option value="">Selecione uma empresa</option>
            {companies.map((company) => (
              <option key={company.id} value={company.id}>
                {company.name}
              </option>
            ))}
          </Field.Select>
          <Field.Select
            name="status"
            label="Status"
            slotProps={{
              select: { native: true },
            }}
          >
            <option value="active">Ativo</option>
            <option value="inactive">Inativo</option>
            <option value="bounced">Bounced</option>
          </Field.Select>
        </Box>

        <Field.Switch name="is_decision_maker" label="Tomador de Decisão" />
      </Stack>
    </Card>
  );

  const renderContact = (
    <Card>
      <Stack spacing={3} sx={{ p: 3 }}>
        <Typography variant="h6">Informações de Contato</Typography>

        <Box
          columnGap={2}
          rowGap={3}
          display="grid"
          gridTemplateColumns={{ xs: 'repeat(1, 1fr)', md: 'repeat(2, 1fr)' }}
        >
          <Field.Text name="email" label="Email" />
          <Field.Text name="phone" label="Telefone" />
          <Field.Text name="mobile" label="Celular" />
          <Field.Text name="whatsapp" label="WhatsApp" />
        </Box>
      </Stack>
    </Card>
  );

  const renderSocial = (
    <Card>
      <Stack spacing={3} sx={{ p: 3 }}>
        <Typography variant="h6">Redes Sociais</Typography>

        <Box
          columnGap={2}
          rowGap={3}
          display="grid"
          gridTemplateColumns={{ xs: 'repeat(1, 1fr)', md: 'repeat(1, 1fr)' }}
        >
          <Field.Text name="linkedin_url" label="LinkedIn" />
          <Field.Text name="facebook_url" label="Facebook" />
          <Field.Text name="instagram_url" label="Instagram" />
        </Box>
      </Stack>
    </Card>
  );

  const renderNotes = (
    <Card>
      <Stack spacing={3} sx={{ p: 3 }}>
        <Typography variant="h6">Observações</Typography>

        <Field.Text name="notes" label="Observações" multiline rows={4} />
      </Stack>
    </Card>
  );

  const renderActions = (
    <Stack direction="row" spacing={2} justifyContent="flex-end">
      <Button
        variant="outlined"
        color="inherit"
        onClick={() => router.push(paths.dashboard.crm.contacts.root)}
      >
        Cancelar
      </Button>

      <LoadingButton type="submit" variant="contained" loading={isSubmitting}>
        {currentContact ? 'Salvar Alterações' : 'Criar Contato'}
      </LoadingButton>
    </Stack>
  );

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 12 }}>
          <Stack spacing={3}>
            {renderDetails}
            {renderContact}
            {renderSocial}
            {renderNotes}
            {renderActions}
          </Stack>
        </Grid>
      </Grid>
    </Form>
  );
}
