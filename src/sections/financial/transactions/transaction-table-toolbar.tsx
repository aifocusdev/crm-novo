'use client';

import type { FinancialAccount, FinancialCategory, TransactionFilters } from 'src/types/financial';

import dayjs from 'dayjs';
import { useCallback } from 'react';

import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

type Props = {
  filters: TransactionFilters;
  onFilters: (name: string, value: any) => void;
  categories: FinancialCategory[];
  accounts: FinancialAccount[];
};

export function TransactionTableToolbar({ filters, onFilters, categories, accounts }: Props) {
  const handleFilterSearch = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onFilters('search', event.target.value);
    },
    [onFilters]
  );

  const handleFilterType = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onFilters('type', event.target.value);
    },
    [onFilters]
  );

  const handleFilterStatus = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onFilters('status', event.target.value);
    },
    [onFilters]
  );

  const handleFilterCategory = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onFilters('category_id', event.target.value);
    },
    [onFilters]
  );

  const handleFilterAccount = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onFilters('account_id', event.target.value);
    },
    [onFilters]
  );

  const handleFilterStartDate = useCallback(
    (newValue: dayjs.Dayjs | null) => {
      onFilters('start_date', newValue ? newValue.format('YYYY-MM-DD') : '');
    },
    [onFilters]
  );

  const handleFilterEndDate = useCallback(
    (newValue: dayjs.Dayjs | null) => {
      onFilters('end_date', newValue ? newValue.format('YYYY-MM-DD') : '');
    },
    [onFilters]
  );

  return (
    <Stack
      spacing={2}
      alignItems={{ xs: 'flex-end', md: 'center' }}
      direction={{ xs: 'column', md: 'row' }}
      sx={{ p: 2.5, pr: { xs: 2.5, md: 1 } }}
    >
      <TextField
        fullWidth
        value={filters.search || ''}
        onChange={handleFilterSearch}
        placeholder="Buscar transação..."
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Iconify icon="eva:search-fill" sx={{ color: 'text.disabled' }} />
            </InputAdornment>
          ),
        }}
      />

      <TextField
        select
        fullWidth
        label="Tipo"
        value={filters.type || ''}
        onChange={handleFilterType}
        SelectProps={{ native: true }}
        sx={{ maxWidth: { md: 180 } }}
      >
        <option value="">Todos</option>
        <option value="income">Receita</option>
        <option value="expense">Despesa</option>
        <option value="transfer">Transferência</option>
      </TextField>

      <TextField
        select
        fullWidth
        label="Status"
        value={filters.status || ''}
        onChange={handleFilterStatus}
        SelectProps={{ native: true }}
        sx={{ maxWidth: { md: 180 } }}
      >
        <option value="">Todos</option>
        <option value="pending">Pendente</option>
        <option value="paid">Pago</option>
        <option value="overdue">Atrasado</option>
        <option value="cancelled">Cancelado</option>
      </TextField>

      <TextField
        select
        fullWidth
        label="Categoria"
        value={filters.category_id || ''}
        onChange={handleFilterCategory}
        SelectProps={{ native: true }}
        sx={{ maxWidth: { md: 200 } }}
      >
        <option value="">Todas</option>
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </TextField>

      <TextField
        select
        fullWidth
        label="Conta"
        value={filters.account_id || ''}
        onChange={handleFilterAccount}
        SelectProps={{ native: true }}
        sx={{ maxWidth: { md: 200 } }}
      >
        <option value="">Todas</option>
        {accounts.map((account) => (
          <option key={account.id} value={account.id}>
            {account.name}
          </option>
        ))}
      </TextField>

      <DatePicker
        label="Data Inicial"
        value={filters.start_date ? dayjs(filters.start_date) : null}
        onChange={handleFilterStartDate}
        slotProps={{
          textField: {
            fullWidth: true,
            sx: { maxWidth: { md: 180 } },
          },
        }}
      />

      <DatePicker
        label="Data Final"
        value={filters.end_date ? dayjs(filters.end_date) : null}
        onChange={handleFilterEndDate}
        slotProps={{
          textField: {
            fullWidth: true,
            sx: { maxWidth: { md: 180 } },
          },
        }}
      />
    </Stack>
  );
}
