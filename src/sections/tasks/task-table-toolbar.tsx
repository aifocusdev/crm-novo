'use client';

import type { TaskStatus, TaskPriority } from 'src/types/tasks';

import { useCallback } from 'react';
import { usePopover } from 'minimal-shared/hooks';

import Stack from '@mui/material/Stack';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';

import { Iconify } from 'src/components/iconify';
import { CustomPopover } from 'src/components/custom-popover';

import { TASK_STATUS_OPTIONS, TASK_PRIORITY_OPTIONS } from 'src/types/tasks';

// ----------------------------------------------------------------------

type Props = {
  filters: {
    search: string;
    status: TaskStatus | '';
    priority: TaskPriority | '';
  };
  onFilters: (name: string, value: any) => void;
  onResetFilters: () => void;
};

export function TaskTableToolbar({ filters, onFilters, onResetFilters }: Props) {
  const popover = usePopover();

  const handleFilterSearch = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onFilters('search', event.target.value);
    },
    [onFilters]
  );

  const handleFilterStatus = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onFilters('status', event.target.value);
    },
    [onFilters]
  );

  const handleFilterPriority = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onFilters('priority', event.target.value);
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
        value={filters.search}
        onChange={handleFilterSearch}
        placeholder="Buscar tarefa..."
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Iconify icon="eva:search-fill" sx={{ color: 'text.disabled' }} />
            </InputAdornment>
          ),
        }}
        sx={{ maxWidth: { md: 240 } }}
      />

      <TextField
        select
        label="Status"
        value={filters.status}
        onChange={handleFilterStatus}
        sx={{ minWidth: 160 }}
      >
        <MenuItem value="">Todos</MenuItem>
        {TASK_STATUS_OPTIONS.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </TextField>

      <TextField
        select
        label="Prioridade"
        value={filters.priority}
        onChange={handleFilterPriority}
        sx={{ minWidth: 160 }}
      >
        <MenuItem value="">Todas</MenuItem>
        {TASK_PRIORITY_OPTIONS.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </TextField>

      <IconButton onClick={popover.onOpen}>
        <Iconify icon="eva:more-vertical-fill" />
      </IconButton>

      <CustomPopover
        open={popover.open}
        anchorEl={popover.anchorEl}
        onClose={popover.onClose}
        slotProps={{ arrow: { placement: 'right-top' } }}
      >
        <MenuItem
          onClick={() => {
            onResetFilters();
            popover.onClose();
          }}
        >
          <Iconify icon="solar:restart-bold" />
          Limpar filtros
        </MenuItem>
      </CustomPopover>
    </Stack>
  );
}
