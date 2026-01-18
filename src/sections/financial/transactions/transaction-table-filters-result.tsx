'use client';

import type { TransactionFilters } from 'src/types/financial';

import { useCallback } from 'react';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

type Props = {
  filters: TransactionFilters;
  onFilters: (name: string, value: any) => void;
  onResetFilters: () => void;
  results: number;
};

export function TransactionTableFiltersResult({
  filters,
  onFilters,
  onResetFilters,
  results,
}: Props) {
  const handleRemoveType = useCallback(() => {
    onFilters('type', '');
  }, [onFilters]);

  const handleRemoveStatus = useCallback(() => {
    onFilters('status', '');
  }, [onFilters]);

  const handleRemoveCategory = useCallback(() => {
    onFilters('category_id', '');
  }, [onFilters]);

  const handleRemoveAccount = useCallback(() => {
    onFilters('account_id', '');
  }, [onFilters]);

  const handleRemoveStartDate = useCallback(() => {
    onFilters('start_date', '');
  }, [onFilters]);

  const handleRemoveEndDate = useCallback(() => {
    onFilters('end_date', '');
  }, [onFilters]);

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'income':
        return 'Receita';
      case 'expense':
        return 'Despesa';
      case 'transfer':
        return 'Transferência';
      default:
        return type;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Pendente';
      case 'paid':
        return 'Pago';
      case 'overdue':
        return 'Atrasado';
      case 'cancelled':
        return 'Cancelado';
      default:
        return status;
    }
  };

  return (
    <Stack spacing={1.5}>
      <Box sx={{ typography: 'body2' }}>
        <strong>{results}</strong>
        <Box component="span" sx={{ color: 'text.secondary', ml: 0.25 }}>
          resultados encontrados
        </Box>
      </Box>

      <Stack flexGrow={1} spacing={1} direction="row" flexWrap="wrap" alignItems="center">
        {filters.type && (
          <Block label="Tipo:">
            <Chip size="small" label={getTypeLabel(filters.type)} onDelete={handleRemoveType} />
          </Block>
        )}

        {filters.status && (
          <Block label="Status:">
            <Chip
              size="small"
              label={getStatusLabel(filters.status)}
              onDelete={handleRemoveStatus}
            />
          </Block>
        )}

        {filters.category_id && (
          <Block label="Categoria:">
            <Chip size="small" label="Filtrado" onDelete={handleRemoveCategory} />
          </Block>
        )}

        {filters.account_id && (
          <Block label="Conta:">
            <Chip size="small" label="Filtrado" onDelete={handleRemoveAccount} />
          </Block>
        )}

        {filters.start_date && (
          <Block label="De:">
            <Chip size="small" label={filters.start_date} onDelete={handleRemoveStartDate} />
          </Block>
        )}

        {filters.end_date && (
          <Block label="Até:">
            <Chip size="small" label={filters.end_date} onDelete={handleRemoveEndDate} />
          </Block>
        )}

        <Button
          color="error"
          onClick={onResetFilters}
          startIcon={<Iconify icon="solar:trash-bin-trash-bold" />}
        >
          Limpar
        </Button>
      </Stack>
    </Stack>
  );
}

// ----------------------------------------------------------------------

type BlockProps = {
  label: string;
  children: React.ReactNode;
};

function Block({ label, children }: BlockProps) {
  return (
    <Stack component={Paper} variant="outlined" spacing={1} direction="row" sx={{ px: 1, py: 0.5 }}>
      <Box component="span" sx={{ typography: 'subtitle2' }}>
        {label}
      </Box>
      <Stack spacing={1} direction="row" flexWrap="wrap">
        {children}
      </Stack>
    </Stack>
  );
}
