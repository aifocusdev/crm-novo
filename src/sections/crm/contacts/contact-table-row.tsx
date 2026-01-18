'use client';

import type { Contact } from 'src/types/crm';

import { useBoolean, usePopover } from 'minimal-shared/hooks';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Avatar from '@mui/material/Avatar';
import MenuItem from '@mui/material/MenuItem';
import TableRow from '@mui/material/TableRow';
import Checkbox from '@mui/material/Checkbox';
import TableCell from '@mui/material/TableCell';
import IconButton from '@mui/material/IconButton';
import ListItemText from '@mui/material/ListItemText';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { ConfirmDialog } from 'src/components/custom-dialog';
import { CustomPopover } from 'src/components/custom-popover';

// ----------------------------------------------------------------------

type Props = {
  row: Contact;
  selected: boolean;
  onEditRow: () => void;
  onViewRow: () => void;
  onSelectRow: () => void;
  onDeleteRow: () => void;
};

export function ContactTableRow({
  row,
  selected,
  onEditRow,
  onViewRow,
  onSelectRow,
  onDeleteRow,
}: Props) {
  const confirm = useBoolean();
  const popover = usePopover();

  const fullName = `${row.first_name} ${row.last_name || ''}`.trim();

  return (
    <>
      <TableRow hover selected={selected} onClick={onViewRow} sx={{ cursor: 'pointer' }}>
        <TableCell padding="checkbox" onClick={(e) => e.stopPropagation()}>
          <Checkbox checked={selected} onClick={onSelectRow} />
        </TableCell>

        <TableCell sx={{ display: 'flex', alignItems: 'center' }}>
          <Avatar
            alt={fullName}
            src={row.avatar_url || undefined}
            sx={{ mr: 2 }}
          >
            {row.first_name.charAt(0).toUpperCase()}
          </Avatar>

          <ListItemText
            primary={
              <Link color="inherit" onClick={onViewRow} sx={{ cursor: 'pointer' }}>
                {fullName}
              </Link>
            }
            secondary={row.job_title}
            primaryTypographyProps={{ typography: 'body2' }}
            secondaryTypographyProps={{
              component: 'span',
              color: 'text.disabled',
            }}
          />
        </TableCell>

        <TableCell>{row.email || '-'}</TableCell>

        <TableCell>{row.phone || row.mobile || '-'}</TableCell>

        <TableCell>
          <Label variant="soft" color={row.is_decision_maker ? 'success' : 'default'}>
            {row.is_decision_maker ? 'Tomador de Decisão' : 'Contato'}
          </Label>
        </TableCell>

        <TableCell align="right" onClick={(e) => e.stopPropagation()}>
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
            onViewRow();
            popover.onClose();
          }}
        >
          <Iconify icon="solar:eye-bold" />
          Ver Detalhes
        </MenuItem>

        <MenuItem
          onClick={() => {
            onEditRow();
            popover.onClose();
          }}
        >
          <Iconify icon="solar:pen-bold" />
          Editar
        </MenuItem>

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
        content="Tem certeza que deseja deletar este contato?"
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
