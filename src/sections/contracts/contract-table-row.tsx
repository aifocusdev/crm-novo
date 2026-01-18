'use client';

import type { Contract } from 'src/types/contracts';

import { useBoolean, usePopover } from 'minimal-shared/hooks';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Avatar from '@mui/material/Avatar';
import Tooltip from '@mui/material/Tooltip';
import MenuList from '@mui/material/MenuList';
import MenuItem from '@mui/material/MenuItem';
import TableRow from '@mui/material/TableRow';
import Checkbox from '@mui/material/Checkbox';
import TableCell from '@mui/material/TableCell';
import IconButton from '@mui/material/IconButton';

import { fDate } from 'src/utils/format-time';
import { fCurrency } from 'src/utils/format-number';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { ConfirmDialog } from 'src/components/custom-dialog';
import { CustomPopover } from 'src/components/custom-popover';

import { getContractStatusConfig } from 'src/types/contracts';

// ----------------------------------------------------------------------

type Props = {
  row: Contract;
  selected: boolean;
  onSelectRow: () => void;
  onDeleteRow: () => void;
  onEditRow: () => void;
  onViewRow: () => void;
  onActivate?: () => void;
};

export function ContractTableRow({
  row,
  selected,
  onSelectRow,
  onDeleteRow,
  onEditRow,
  onViewRow,
  onActivate,
}: Props) {
  const confirm = useBoolean();
  const popover = usePopover();

  const statusConfig = getContractStatusConfig(row.status);

  return (
    <>
      <TableRow hover selected={selected}>
        <TableCell padding="checkbox">
          <Checkbox checked={selected} onClick={onSelectRow} />
        </TableCell>

        <TableCell>
          <Stack direction="row" alignItems="center" spacing={2}>
            <Avatar sx={{ bgcolor: 'primary.main' }}>
              <Iconify icon={'mdi:file-document-outline' as any} />
            </Avatar>

            <Stack>
              <Link
                color="inherit"
                onClick={onViewRow}
                sx={{ cursor: 'pointer', typography: 'subtitle2' }}
              >
                {row.title}
              </Link>
              {row.company && (
                <Box component="span" sx={{ color: 'text.secondary', typography: 'caption' }}>
                  {row.company.name}
                </Box>
              )}
            </Stack>
          </Stack>
        </TableCell>

        <TableCell>
          <Label variant="soft" color={statusConfig.color}>
            {statusConfig.label}
          </Label>
        </TableCell>

        <TableCell>{fCurrency(row.value)}</TableCell>

        <TableCell>{row.start_date ? fDate(row.start_date) : '-'}</TableCell>

        <TableCell>{row.end_date ? fDate(row.end_date) : '-'}</TableCell>

        <TableCell align="right" sx={{ px: 1 }}>
          {row.status === 'draft' && onActivate && (
            <Tooltip title="Ativar Contrato">
              <IconButton color="success" onClick={onActivate}>
                <Iconify icon={'mdi:check-circle' as any} />
              </IconButton>
            </Tooltip>
          )}

          <IconButton color={popover.open ? 'inherit' : 'default'} onClick={popover.onOpen}>
            <Iconify icon={'eva:more-vertical-fill' as any} />
          </IconButton>
        </TableCell>
      </TableRow>

      <CustomPopover
        open={popover.open}
        anchorEl={popover.anchorEl}
        onClose={popover.onClose}
        slotProps={{ arrow: { placement: 'right-top' } }}
      >
        <MenuList>
          <MenuItem
            onClick={() => {
              onViewRow();
              popover.onClose();
            }}
          >
            <Iconify icon={'solar:eye-bold' as any} />
            Visualizar
          </MenuItem>

          <MenuItem
            onClick={() => {
              onEditRow();
              popover.onClose();
            }}
          >
            <Iconify icon={'solar:pen-bold' as any} />
            Editar
          </MenuItem>

          <MenuItem
            onClick={() => {
              confirm.onTrue();
              popover.onClose();
            }}
            sx={{ color: 'error.main' }}
          >
            <Iconify icon={'solar:trash-bin-trash-bold' as any} />
            Excluir
          </MenuItem>
        </MenuList>
      </CustomPopover>

      <ConfirmDialog
        open={confirm.value}
        onClose={confirm.onFalse}
        title="Excluir Contrato"
        content="Tem certeza que deseja excluir este contrato?"
        action={
          <Button variant="contained" color="error" onClick={onDeleteRow}>
            Excluir
          </Button>
        }
      />
    </>
  );
}
