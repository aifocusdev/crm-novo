'use client';

import type { FinancialAccount } from 'src/types/financial';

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

import { financialAccountsApi } from 'src/services/financial';

import { toast } from 'src/components/snackbar';
import { Form, Field } from 'src/components/hook-form';

// ----------------------------------------------------------------------

export type AccountNewEditFormProps = {
  currentAccount?: FinancialAccount;
};

export const AccountSchema = zod.object({
  name: zod.string().min(1, { message: 'Nome é obrigatório!' }),
  type: zod.enum(['checking', 'savings', 'credit_card', 'cash', 'investment']),
  bank_name: zod.string().optional(),
  bank_code: zod.string().optional(),
  agency: zod.string().optional(),
  account_number: zod.string().optional(),
  initial_balance: zod.number().optional(),
  currency: zod.string().optional(),
  is_active: zod.boolean().optional(),
});

export type AccountSchemaType = zod.infer<typeof AccountSchema>;

// ----------------------------------------------------------------------

export function AccountNewEditForm({ currentAccount }: AccountNewEditFormProps) {
  const router = useRouter();

  const defaultValues = useMemo(
    () => ({
      name: currentAccount?.name || '',
      type: (currentAccount?.type as 'checking' | 'savings' | 'credit_card' | 'cash' | 'investment') || 'checking',
      bank_name: currentAccount?.bank_name || '',
      bank_code: currentAccount?.bank_code || '',
      agency: currentAccount?.agency || '',
      account_number: currentAccount?.account_number || '',
      initial_balance: currentAccount?.initial_balance ? Number(currentAccount.initial_balance) : 0,
      currency: currentAccount?.currency || 'BRL',
      is_active: currentAccount?.is_active ?? true,
    }),
    [currentAccount]
  );

  const methods = useForm<AccountSchemaType>({
    mode: 'all',
    resolver: zodResolver(AccountSchema),
    defaultValues,
  });

  const {
    reset,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  useEffect(() => {
    if (currentAccount) {
      reset(defaultValues);
    }
  }, [currentAccount, defaultValues, reset]);

  const onSubmit = handleSubmit(async (data) => {
    try {
      if (currentAccount) {
        await financialAccountsApi.update(currentAccount.id, data as any);
        toast.success('Conta atualizada com sucesso!');
      } else {
        await financialAccountsApi.create(data as any);
        toast.success('Conta criada com sucesso!');
      }
      router.push(paths.dashboard.financial.accounts.root);
    } catch (error) {
      console.error(error);
      toast.error('Erro ao salvar conta!');
    }
  });

  const renderDetails = (
    <Card>
      <Stack spacing={3} sx={{ p: 3 }}>
        <Typography variant="h6">Informações da Conta</Typography>

        <Box
          columnGap={2}
          rowGap={3}
          display="grid"
          gridTemplateColumns={{ xs: 'repeat(1, 1fr)', md: 'repeat(2, 1fr)' }}
        >
          <Field.Text name="name" label="Nome da Conta *" />

          <Field.Select
            name="type"
            label="Tipo de Conta *"
            slotProps={{
              select: { native: true },
            }}
          >
            <option value="checking">Conta Corrente</option>
            <option value="savings">Poupança</option>
            <option value="credit_card">Cartão de Crédito</option>
            <option value="cash">Dinheiro</option>
            <option value="investment">Investimento</option>
          </Field.Select>

          <Field.Text name="bank_name" label="Nome do Banco" />

          <Field.Text name="bank_code" label="Código do Banco" />

          <Field.Text name="agency" label="Agência" />

          <Field.Text name="account_number" label="Número da Conta" />

          <Field.Text
            name="initial_balance"
            label="Saldo Inicial"
            type="number"
            InputProps={{
              startAdornment: <Box sx={{ mr: 1 }}>R$</Box>,
            }}
          />

          <Field.Select
            name="currency"
            label="Moeda"
            slotProps={{
              select: { native: true },
            }}
          >
            <option value="BRL">Real (BRL)</option>
            <option value="USD">Dólar (USD)</option>
            <option value="EUR">Euro (EUR)</option>
          </Field.Select>
        </Box>

        <Field.Switch name="is_active" label="Conta Ativa" />
      </Stack>
    </Card>
  );

  const renderActions = (
    <Stack direction="row" spacing={2} justifyContent="flex-end">
      <Button
        variant="outlined"
        color="inherit"
        onClick={() => router.push(paths.dashboard.financial.accounts.root)}
      >
        Cancelar
      </Button>

      <LoadingButton type="submit" variant="contained" loading={isSubmitting}>
        {currentAccount ? 'Salvar Alterações' : 'Criar Conta'}
      </LoadingButton>
    </Stack>
  );

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 12 }}>
          <Stack spacing={3}>
            {renderDetails}
            {renderActions}
          </Stack>
        </Grid>
      </Grid>
    </Form>
  );
}
