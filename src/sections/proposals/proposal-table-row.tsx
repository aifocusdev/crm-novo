'use client';

import type { Proposal } from 'src/types/proposals';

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

import { getProposalStatusConfig } from 'src/types/proposals';

// ----------------------------------------------------------------------

type Props = {
  row: Proposal;
  selected: boolean;
  onSelectRow: () => void;
  onDeleteRow: () => void;
  onEditRow: () => void;
  onViewRow: () => void;
  onSend?: () => void;
  onAccept?: () => void;
};

export function ProposalTableRow({
  row,
  selected,
  onSelectRow,
  onDeleteRow,
  onEditRow,
  onViewRow,
  onSend,
  onAccept,
}: Props) {
  const confirm = useBoolean();
  const popover = usePopover();

  const statusConfig = getProposalStatusConfig(row.status);

  return (
    <>
      <TableRow hover selected={selected}>
        <TableCell padding="checkbox">
          <Checkbox checked={selected} onClick={onSelectRow} />
        </TableCell>

        <TableCell>
          <Stack direction="row" alignItems="center" spacing={2}>
            <Avatar sx={{ bgcolor: 'info.main' }}>
              <Iconify icon={'mdi:file-document-edit-outline' as any} />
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

        <TableCell>{fCurrency(row.total)}</TableCell>

        <TableCell>{row.valid_until ? fDate(row.valid_until) : '-'}</TableCell>

        <TableCell align="right" sx={{ px: 1 }}>
          {row.status === 'draft' && onSend && (
            <Tooltip title="Enviar Proposta">
              <IconButton color="info" onClick={onSend}>
                <Iconify icon={'mdi:send' as any} />
              </IconButton>
            </Tooltip>
          )}

          {(row.status === 'sent' || row.status === 'viewed') && onAccept && (
            <Tooltip title="Marcar como Aceita">
              <IconButton color="success" onClick={onAccept}>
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
        title="Excluir Proposta"
        content="Tem certeza que deseja excluir esta proposta?"
        action={
          <Button variant="contained" color="error" onClick={onDeleteRow}>
            Excluir
          </Button>
        }
      />
    </>
  );
}
