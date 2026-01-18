'use client';

import type { ProposalTemplate } from 'src/types/proposals';

import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import IconButton from '@mui/material/IconButton';

import { fDateTime } from 'src/utils/format-time';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';

import { PROPOSAL_TEMPLATE_CATEGORIES } from 'src/types/proposals';

// ----------------------------------------------------------------------

type Props = {
  row: ProposalTemplate;
  onEditRow: VoidFunction;
  onDeleteRow: VoidFunction;
  onDuplicate: VoidFunction;
  onToggleActive: VoidFunction;
  onSetDefault: VoidFunction;
};

export function ProposalTemplateTableRow({
  row,
  onEditRow,
  onDeleteRow,
  onDuplicate,
  onToggleActive,
  onSetDefault,
}: Props) {
  const categoryLabel = PROPOSAL_TEMPLATE_CATEGORIES.find(
    (cat) => cat.value === row.category
  )?.label || row.category || 'Outro';

  return (
    <TableRow hover>
      <TableCell>
        <Stack direction="row" alignItems="center" spacing={1}>
          <Iconify
            icon="solar:file-text-bold"
            width={24}
            sx={{ color: 'primary.main' }}
          />
          <Stack>
            <span style={{ fontWeight: 600 }}>{row.name}</span>
            {row.description && (
              <span style={{ fontSize: '0.875rem', color: 'text.secondary' }}>
                {row.description.substring(0, 50)}
                {row.description.length > 50 ? '...' : ''}
              </span>
            )}
          </Stack>
        </Stack>
      </TableCell>

      <TableCell>
        <Label variant="soft" color="default">
          {categoryLabel}
        </Label>
      </TableCell>

      <TableCell>
        {row.is_default ? (
          <Label variant="soft" color="primary">
            Padrao
          </Label>
        ) : (
          '-'
        )}
      </TableCell>

      <TableCell>
        <Label variant="soft" color={row.is_active ? 'success' : 'error'}>
          {row.is_active ? 'Ativo' : 'Inativo'}
        </Label>
      </TableCell>

      <TableCell>
        {row.updated_at ? fDateTime(row.updated_at) : fDateTime(row.created_at)}
      </TableCell>

      <TableCell align="right">
        <Stack direction="row" spacing={0.5} justifyContent="flex-end">
          <Tooltip title="Editar">
            <IconButton onClick={onEditRow} size="small">
              <Iconify icon="solar:pen-bold" />
            </IconButton>
          </Tooltip>

          <Tooltip title="Duplicar">
            <IconButton onClick={onDuplicate} size="small">
              <Iconify icon="solar:copy-bold" />
            </IconButton>
          </Tooltip>

          {!row.is_default && (
            <Tooltip title="Definir como Padrao">
              <IconButton onClick={onSetDefault} size="small">
                <Iconify icon="eva:star-fill" />
              </IconButton>
            </Tooltip>
          )}

          <Tooltip title={row.is_active ? 'Desativar' : 'Ativar'}>
            <IconButton onClick={onToggleActive} size="small" color={row.is_active ? 'warning' : 'success'}>
              <Iconify icon={row.is_active ? 'solar:eye-closed-bold' : 'solar:eye-bold'} />
            </IconButton>
          </Tooltip>

          <Tooltip title="Excluir">
            <IconButton onClick={onDeleteRow} size="small" color="error">
              <Iconify icon="solar:trash-bin-trash-bold" />
            </IconButton>
          </Tooltip>
        </Stack>
      </TableCell>
    </TableRow>
  );
}
