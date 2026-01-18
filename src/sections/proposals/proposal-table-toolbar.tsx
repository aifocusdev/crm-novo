'use client';

import type { ProposalStatus, ProposalFilters } from 'src/types/proposals';

import Stack from '@mui/material/Stack';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';

import { Iconify } from 'src/components/iconify';

import { PROPOSAL_STATUS_OPTIONS } from 'src/types/proposals';

// ----------------------------------------------------------------------

type Props = {
  filters: ProposalFilters;
  onFilters: (name: string, value: ProposalStatus | string | undefined) => void;
  onResetFilters: () => void;
};

export function ProposalTableToolbar({ filters, onFilters, onResetFilters }: Props) {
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
        onChange={(e) => onFilters('search', e.target.value)}
        placeholder="Buscar proposta..."
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <Iconify icon={'eva:search-fill' as any} sx={{ color: 'text.disabled' }} />
              </InputAdornment>
            ),
          },
        }}
      />

      <TextField
        select
        label="Status"
        value={filters.status || ''}
        onChange={(e) => onFilters('status', e.target.value as ProposalStatus || undefined)}
        sx={{ minWidth: 180 }}
      >
        <MenuItem value="">Todos</MenuItem>
        {PROPOSAL_STATUS_OPTIONS.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </TextField>
    </Stack>
  );
}
