'use client';

import type { Company, CompanyStatus } from 'src/types/crm';

import { z as zod } from 'zod';
import { useForm } from 'react-hook-form';
import { useMemo, useEffect } from 'react';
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

import { companiesApi } from 'src/services/crm';

import { toast } from 'src/components/snackbar';
import { Form, Field } from 'src/components/hook-form';

// ----------------------------------------------------------------------

export type CompanyNewEditFormProps = {
  currentCompany?: Company;
};

export const CompanySchema = zod.object({
  name: zod.string().min(1, { message: 'Nome é obrigatório!' }),
  legal_name: zod.string().optional(),
  document: zod.string().optional(),
  email: zod.string().email({ message: 'Email inválido!' }).optional().or(zod.literal('')),
  phone: zod.string().optional(),
  website: zod.string().url({ message: 'URL inválida!' }).optional().or(zod.literal('')),
  address_street: zod.string().optional(),
  address_city: zod.string().optional(),
  address_state: zod.string().optional(),
  address_zipcode: zod.string().optional(),
  address_country: zod.string().optional(),
  status: zod.enum(['lead', 'prospect', 'customer', 'inactive']),
  industry: zod.string().optional(),
  company_size: zod.string().optional(),
  annual_revenue: zod.number().optional(),
  notes: zod.string().optional(),
  tags: zod.array(zod.string()).optional(),
});

export type CompanySchemaType = zod.infer<typeof CompanySchema>;

// ----------------------------------------------------------------------

export function CompanyNewEditForm({ currentCompany }: CompanyNewEditFormProps) {
  const router = useRouter();

  const defaultValues = useMemo(
    () => ({
      name: currentCompany?.name || '',
      legal_name: currentCompany?.legal_name || '',
      document: currentCompany?.document || '',
      email: currentCompany?.email || '',
      phone: currentCompany?.phone || '',
      website: currentCompany?.website || '',
      address_street: currentCompany?.address_street || '',
      address_city: currentCompany?.address_city || '',
      address_state: currentCompany?.address_state || '',
      address_zipcode: currentCompany?.address_zipcode || '',
      address_country: currentCompany?.address_country || 'Brasil',
      status: (currentCompany?.status as CompanyStatus) || 'lead',
      industry: currentCompany?.industry || '',
      company_size: currentCompany?.company_size || '',
      annual_revenue: currentCompany?.annual_revenue || undefined,
      notes: currentCompany?.notes || '',
      tags: currentCompany?.tags || [],
    }),
    [currentCompany]
  );

  const methods = useForm<CompanySchemaType>({
    mode: 'all',
    resolver: zodResolver(CompanySchema),
    defaultValues,
  });

  const {
    reset,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  useEffect(() => {
    if (currentCompany) {
      reset(defaultValues);
    }
  }, [currentCompany, defaultValues, reset]);

  const onSubmit = handleSubmit(async (data) => {
    try {
      if (currentCompany) {
        await companiesApi.update(currentCompany.id, data as any);
        toast.success('Empresa atualizada com sucesso!');
      } else {
        await companiesApi.create(data as any);
        toast.success('Empresa criada com sucesso!');
      }
      router.push(paths.dashboard.crm.companies.root);
    } catch (error) {
      console.error(error);
      toast.error('Erro ao salvar empresa!');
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
          <Field.Text name="name" label="Nome da Empresa *" />
          <Field.Text name="legal_name" label="Razão Social" />
          <Field.Text name="document" label="CNPJ/CPF" />
          <Field.Select
            name="status"
            label="Status *"
            slotProps={{
              select: { native: true },
            }}
          >
            <option value="lead">Lead</option>
            <option value="prospect">Prospect</option>
            <option value="customer">Cliente</option>
            <option value="inactive">Inativo</option>
          </Field.Select>
        </Box>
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
          <Field.Text name="website" label="Website" />
        </Box>
      </Stack>
    </Card>
  );

  const renderAddress = (
    <Card>
      <Stack spacing={3} sx={{ p: 3 }}>
        <Typography variant="h6">Endereço</Typography>

        <Box
          columnGap={2}
          rowGap={3}
          display="grid"
          gridTemplateColumns={{ xs: 'repeat(1, 1fr)', md: 'repeat(2, 1fr)' }}
        >
          <Box sx={{ gridColumn: '1 / -1' }}>
            <Field.Text name="address_street" label="Endereço" />
          </Box>
          <Field.Text name="address_city" label="Cidade" />
          <Field.Text name="address_state" label="Estado" />
          <Field.Text name="address_zipcode" label="CEP" />
          <Field.Text name="address_country" label="País" />
        </Box>
      </Stack>
    </Card>
  );

  const renderAdditional = (
    <Card>
      <Stack spacing={3} sx={{ p: 3 }}>
        <Typography variant="h6">Informações Adicionais</Typography>

        <Box
          columnGap={2}
          rowGap={3}
          display="grid"
          gridTemplateColumns={{ xs: 'repeat(1, 1fr)', md: 'repeat(2, 1fr)' }}
        >
          <Field.Text name="industry" label="Setor" />
          <Field.Text name="company_size" label="Porte da Empresa" />
          <Field.Text name="annual_revenue" label="Faturamento Anual (R$)" type="number" />
        </Box>

        <Field.Text name="notes" label="Observações" multiline rows={4} />
      </Stack>
    </Card>
  );

  const renderActions = (
    <Stack direction="row" spacing={2} justifyContent="flex-end">
      <Button
        variant="outlined"
        color="inherit"
        onClick={() => router.push(paths.dashboard.crm.companies.root)}
      >
        Cancelar
      </Button>

      <LoadingButton type="submit" variant="contained" loading={isSubmitting}>
        {currentCompany ? 'Salvar Alterações' : 'Criar Empresa'}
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
            {renderAddress}
            {renderAdditional}
            {renderActions}
          </Stack>
        </Grid>
      </Grid>
    </Form>
  );
}
