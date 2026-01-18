'use client';

import type { Company } from 'src/types/crm';
import type { FinancialAccount, FinancialCategory, FinancialTransaction } from 'src/types/financial';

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

import { companiesApi } from 'src/services/crm';
import {
  financialAccountsApi,
  financialCategoriesApi,
  financialTransactionsApi,
} from 'src/services/financial';

import { toast } from 'src/components/snackbar';
import { Form, Field } from 'src/components/hook-form';

// ----------------------------------------------------------------------

export type TransactionNewEditFormProps = {
  currentTransaction?: FinancialTransaction;
};

export const TransactionSchema = zod.object({
  type: zod.enum(['income', 'expense', 'transfer'], {
    error: 'Tipo é obrigatório!',
  }),
  category_id: zod.string().min(1, { message: 'Categoria é obrigatória!' }),
  account_id: zod.string().min(1, { message: 'Conta é obrigatória!' }),
  amount: zod.number().min(0.01, { message: 'Valor deve ser maior que zero!' }),
  description: zod.string().min(1, { message: 'Descrição é obrigatória!' }),
  transaction_date: zod.string().min(1, { message: 'Data é obrigatória!' }),
  status: zod.enum(['pending', 'paid', 'overdue', 'cancelled']).optional(),
  company_id: zod.string().optional(),
  notes: zod.string().optional(),
  tags: zod.array(zod.string()).optional(),
});

export type TransactionSchemaType = zod.infer<typeof TransactionSchema>;

// ----------------------------------------------------------------------

export function TransactionNewEditForm({ currentTransaction }: TransactionNewEditFormProps) {
  const router = useRouter();
  const [categories, setCategories] = useState<FinancialCategory[]>([]);
  const [accounts, setAccounts] = useState<FinancialAccount[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);

  const defaultValues = useMemo(
    (): TransactionSchemaType => ({
      type: (currentTransaction?.type as 'income' | 'expense' | 'transfer') || 'expense',
      category_id: currentTransaction?.category_id || '',
      account_id: currentTransaction?.account_id || '',
      amount: currentTransaction?.amount ? Number(currentTransaction.amount) : 0,
      description: currentTransaction?.description || '',
      transaction_date:
        currentTransaction?.transaction_date || new Date().toISOString().split('T')[0],
      status: (currentTransaction?.status as 'pending' | 'paid' | 'overdue' | 'cancelled') || 'pending',
      company_id: currentTransaction?.company_id || '',
      notes: currentTransaction?.notes || '',
      tags: currentTransaction?.tags || [],
    }),
    [currentTransaction]
  );

  const methods = useForm<TransactionSchemaType>({
    mode: 'all',
    resolver: zodResolver(TransactionSchema),
    defaultValues,
  });

  const {
    reset,
    watch,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const selectedType = watch('type');

  useEffect(() => {
    if (currentTransaction) {
      reset(defaultValues);
    }
  }, [currentTransaction, defaultValues, reset]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [categoriesData, accountsData, companiesData] = await Promise.all([
          financialCategoriesApi.list({ is_active: true }),
          financialAccountsApi.list({ is_active: true }),
          companiesApi.list(),
        ]);
        setCategories(categoriesData);
        setAccounts(accountsData);
        setCompanies(companiesData);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
    fetchData();
  }, []);

  // Filtrar categorias por tipo
  const filteredCategories = categories.filter((cat) => cat.type === selectedType);

  const onSubmit = handleSubmit(async (data) => {
    try {
      if (currentTransaction) {
        await financialTransactionsApi.update(currentTransaction.id, data);
        toast.success('Transação atualizada com sucesso!');
      } else {
        await financialTransactionsApi.create(data);
        toast.success('Transação criada com sucesso!');
      }
      router.push(paths.dashboard.financial.transactions.root);
    } catch (error) {
      console.error(error);
      toast.error('Erro ao salvar transação!');
    }
  });

  const renderDetails = (
    <Card>
      <Stack spacing={3} sx={{ p: 3 }}>
        <Typography variant="h6">Informações da Transação</Typography>

        <Box
          columnGap={2}
          rowGap={3}
          display="grid"
          gridTemplateColumns={{ xs: 'repeat(1, 1fr)', md: 'repeat(2, 1fr)' }}
        >
          <Field.Select
            name="type"
            label="Tipo *"
            slotProps={{
              select: { native: true },
            }}
          >
            <option value="income">Receita</option>
            <option value="expense">Despesa</option>
            <option value="transfer">Transferência</option>
          </Field.Select>

          <Field.Select
            name="category_id"
            label="Categoria *"
            slotProps={{
              select: { native: true },
            }}
          >
            <option value="">Selecione uma categoria</option>
            {filteredCategories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Field.Select>

          <Field.Select
            name="account_id"
            label="Conta *"
            slotProps={{
              select: { native: true },
            }}
          >
            <option value="">Selecione uma conta</option>
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.name}
              </option>
            ))}
          </Field.Select>

          <Field.Text
            name="amount"
            label="Valor *"
            type="number"
            InputProps={{
              startAdornment: <Box sx={{ mr: 1 }}>R$</Box>,
            }}
          />

          <Field.Text name="transaction_date" label="Data *" type="date" />

          <Field.Select
            name="status"
            label="Status"
            slotProps={{
              select: { native: true },
            }}
          >
            <option value="pending">Pendente</option>
            <option value="paid">Pago</option>
            <option value="overdue">Atrasado</option>
            <option value="cancelled">Cancelado</option>
          </Field.Select>

          <Field.Select
            name="company_id"
            label="Empresa (Opcional)"
            slotProps={{
              select: { native: true },
            }}
          >
            <option value="">Nenhuma</option>
            {companies.map((company) => (
              <option key={company.id} value={company.id}>
                {company.name}
              </option>
            ))}
          </Field.Select>
        </Box>

        <Field.Text name="description" label="Descrição *" multiline rows={3} />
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
        onClick={() => router.push(paths.dashboard.financial.transactions.root)}
      >
        Cancelar
      </Button>

      <LoadingButton type="submit" variant="contained" loading={isSubmitting}>
        {currentTransaction ? 'Salvar Alterações' : 'Criar Transação'}
      </LoadingButton>
    </Stack>
  );

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 12 }}>
          <Stack spacing={3}>
            {renderDetails}
            {renderNotes}
            {renderActions}
          </Stack>
        </Grid>
      </Grid>
    </Form>
  );
}
