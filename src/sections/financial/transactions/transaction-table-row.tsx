'use client';

import type { TransactionWithDetails } from 'src/types/financial';

import { useBoolean, usePopover } from 'minimal-shared/hooks';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import MenuItem from '@mui/material/MenuItem';
import TableRow from '@mui/material/TableRow';
import Checkbox from '@mui/material/Checkbox';
import TableCell from '@mui/material/TableCell';
import IconButton from '@mui/material/IconButton';
import ListItemText from '@mui/material/ListItemText';

import { fDate } from 'src/utils/format-time';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { ConfirmDialog } from 'src/components/custom-dialog';
import { CustomPopover } from 'src/components/custom-popover';

// ----------------------------------------------------------------------

type Props = {
  row: TransactionWithDetails;
  selected: boolean;
  onEditRow: () => void;
  onSelectRow: () => void;
  onDeleteRow: () => void;
  onMarkAsPaid?: () => void;
};

export function TransactionTableRow({
  row,
  selected,
  onEditRow,
  onSelectRow,
  onDeleteRow,
  onMarkAsPaid,
}: Props) {
  const confirm = useBoolean();
  const popover = usePopover();

  const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'success';
      case 'pending':
        return 'warning';
      case 'overdue':
        return 'error';
      case 'cancelled':
        return 'default';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'paid':
        return 'Pago';
      case 'pending':
        return 'Pendente';
      case 'overdue':
        return 'Atrasado';
      case 'cancelled':
        return 'Cancelado';
      default:
        return status;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'income':
        return 'eva:arrow-upward-fill';
      case 'expense':
        return 'eva:arrow-downward-fill';
      case 'transfer':
        return 'eva:swap-fill';
      default:
        return 'eva:minus-fill';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'income':
        return 'success';
      case 'expense':
        return 'error';
      case 'transfer':
        return 'info';
      default:
        return 'default';
    }
  };

  return (
    <>
      <TableRow hover selected={selected}>
        <TableCell padding="checkbox">
          <Checkbox checked={selected} onClick={onSelectRow} />
        </TableCell>

        <TableCell>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Iconify
              icon={getTypeIcon(row.type) as any}
              sx={{
                color: row.type === 'income' ? 'success.main' : 'error.main',
                width: 20,
                height: 20,
              }}
            />
            <Box>
              <ListItemText
                primary={row.description}
                secondary={fDate(row.transaction_date)}
                primaryTypographyProps={{ typography: 'body2' }}
                secondaryTypographyProps={{
                  component: 'span',
                  color: 'text.disabled',
                  typography: 'caption',
                }}
              />
            </Box>
          </Box>
        </TableCell>

        <TableCell>
          <Chip
            label={row.categoryName || '-'}
            size="small"
            variant="soft"
            color="default"
          />
        </TableCell>

        <TableCell>{row.accountName || '-'}</TableCell>

        <TableCell>
          <Box
            sx={{
              color: row.type === 'income' ? 'success.main' : 'error.main',
              fontWeight: 'bold',
            }}
          >
            {row.type === 'income' ? '+' : '-'} {formatCurrency(Number(row.amount))}
          </Box>
        </TableCell>

        <TableCell>
          <Label variant="soft" color={getStatusColor(row.status || 'pending')}>
            {getStatusLabel(row.status || 'pending')}
          </Label>
        </TableCell>

        <TableCell align="right">
          <IconButton color={popover.open ? 'inherit' : 'default'} onClick={popover.onOpen}>
            <Iconify icon="eva:more-vertical-fill" />
          </IconButton>
        </TableCell>
      </TableRow>

      <CustomPopover
        open={popover.open}
        anchorEl={popover.anchorEl}
        onClose={popover.onClose}
        slotProps={{ arrow: { placement: 'right-top' } }}
      >
        <MenuItem
          onClick={() => {
            onEditRow();
            popover.onClose();
          }}
        >
          <Iconify icon="solar:pen-bold" />
          Editar
        </MenuItem>

        {row.status === 'pending' && onMarkAsPaid && (
          <MenuItem
            onClick={() => {
              onMarkAsPaid();
              popover.onClose();
            }}
          >
            <Iconify icon="solar:check-circle-bold" />
            Marcar como Pago
          </MenuItem>
        )}

        <MenuItem
          onClick={() => {
            confirm.onTrue();
            popover.onClose();
          }}
          sx={{ color: 'error.main' }}
        >
          <Iconify icon="solar:trash-bin-trash-bold" />
          Deletar
        </MenuItem>
      </CustomPopover>

      <ConfirmDialog
        open={confirm.value}
        onClose={confirm.onFalse}
        title="Deletar"
        content="Tem certeza que deseja deletar esta transação?"
        action={
          <Box sx={{ display: 'flex', gap: 1 }}>
            <IconButton onClick={confirm.onFalse}>Cancelar</IconButton>
            <IconButton
              color="error"
              onClick={() => {
                onDeleteRow();
                confirm.onFalse();
              }}
            >
              Deletar
            </IconButton>
          </Box>
        }
      />
    </>
  );
}
