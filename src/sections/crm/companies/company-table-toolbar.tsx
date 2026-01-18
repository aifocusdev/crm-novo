'use client';

import type { CompanyFilters } from 'src/types/crm';

import { useCallback } from 'react';

import Stack from '@mui/material/Stack';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

type Props = {
  filters: CompanyFilters;
  onFilters: (name: string, value: any) => void;
  onResetFilters: () => void;
};

export function CompanyTableToolbar({ filters, onFilters, onResetFilters }: Props) {
  const handleFilterSearch = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onFilters('search', event.target.value);
    },
    [onFilters]
  );

  const handleFilterStatus = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onFilters('status', event.target.value || undefined);
    },
    [onFilters]
  );

  return (
    <Stack
      spacing={2}
      alignItems={{ xs: 'flex-end', md: 'center' }}
      direction={{ xs: 'column', md: 'row' }}
      sx={{ p: 2.5 }}
    >
      <TextField
        fullWidth
        value={filters.search}
        onChange={handleFilterSearch}
        placeholder="Buscar empresas..."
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
        value={filters.status || ''}
        onChange={handleFilterStatus}
        SelectProps={{
          displayEmpty: true,
        }}
        sx={{ maxWidth: { md: 240 } }}
      >
        <MenuItem value="">Todos os Status</MenuItem>
        <MenuItem value="lead">Lead</MenuItem>
        <MenuItem value="prospect">Prospect</MenuItem>
        <MenuItem value="customer">Cliente</MenuItem>
        <MenuItem value="inactive">Inativo</MenuItem>
      </TextField>
    </Stack>
  );
}
