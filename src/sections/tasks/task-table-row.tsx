'use client';

import type { Task } from 'src/types/tasks';

import dayjs from 'dayjs';
import { useState, useCallback } from 'react';
import { usePopover } from 'minimal-shared/hooks';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import MenuList from '@mui/material/MenuList';
import MenuItem from '@mui/material/MenuItem';
import Checkbox from '@mui/material/Checkbox';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import IconButton from '@mui/material/IconButton';

import { RouterLink } from 'src/routes/components';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { ConfirmDialog } from 'src/components/custom-dialog';
import { CustomPopover } from 'src/components/custom-popover';

import { TASK_STATUS_OPTIONS, TASK_PRIORITY_OPTIONS } from 'src/types/tasks';

// ----------------------------------------------------------------------

type Props = {
  row: Task;
  selected: boolean;
  editHref: string;
  onSelectRow: () => void;
  onDeleteRow: () => void;
  onCompleteRow: () => void;
};

export function TaskTableRow({
  row,
  selected,
  editHref,
  onSelectRow,
  onDeleteRow,
  onCompleteRow,
}: Props) {
  const popover = usePopover();
  const [openConfirm, setOpenConfirm] = useState(false);

  const handleOpenConfirm = useCallback(() => {
    setOpenConfirm(true);
  }, []);

  const handleCloseConfirm = useCallback(() => {
    setOpenConfirm(false);
  }, []);

  const statusOption = TASK_STATUS_OPTIONS.find((s) => s.value === row.status);
  const priorityOption = TASK_PRIORITY_OPTIONS.find((p) => p.value === row.priority);

  const isOverdue = row.due_date && !row.completed_at && dayjs(row.due_date).isBefore(dayjs(), 'day');

  return (
    <>
      <TableRow hover selected={selected}>
        <TableCell padding="checkbox">
          <Checkbox checked={selected} onClick={onSelectRow} />
        </TableCell>

        <TableCell>
          <Stack spacing={0.5}>
            <Link
              component={RouterLink}
              href={editHref}
              color="inherit"
              sx={{
                fontWeight: 600,
                textDecoration: row.status === 'done' ? 'line-through' : 'none',
                color: row.status === 'done' ? 'text.disabled' : 'text.primary',
              }}
            >
              {row.title}
            </Link>
            {row.description && (
              <Box
                component="span"
                sx={{
                  color: 'text.secondary',
                  fontSize: '0.75rem',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  maxWidth: 300,
                  display: 'block',
                }}
              >
                {row.description}
              </Box>
            )}
          </Stack>
        </TableCell>

        <TableCell>
          <Label variant="soft" color={statusOption?.color || 'default'}>
            {statusOption?.label || row.status}
          </Label>
        </TableCell>

        <TableCell>
          <Label variant="soft" color={priorityOption?.color || 'default'}>
            {priorityOption?.label || row.priority}
          </Label>
        </TableCell>

        <TableCell>
          {row.due_date ? (
            <Stack direction="row" alignItems="center" spacing={0.5}>
              <Box
                component="span"
                sx={{
                  color: isOverdue ? 'error.main' : 'text.primary',
                  fontWeight: isOverdue ? 600 : 400,
                }}
              >
                {dayjs(row.due_date).format('DD/MM/YYYY')}
              </Box>
              {isOverdue && (
                <Tooltip title="Atrasada">
                  <Iconify icon="solar:danger-bold" width={16} sx={{ color: 'error.main' }} />
                </Tooltip>
              )}
            </Stack>
          ) : (
            <Box component="span" sx={{ color: 'text.disabled' }}>
              -
            </Box>
          )}
        </TableCell>

        <TableCell>
          {row.tags && row.tags.length > 0 ? (
            <Stack direction="row" spacing={0.5} flexWrap="wrap">
              {row.tags.slice(0, 2).map((tag) => (
                <Label key={tag} variant="soft" color="default" sx={{ fontSize: '0.7rem' }}>
                  {tag}
                </Label>
              ))}
              {row.tags.length > 2 && (
                <Label variant="soft" color="default" sx={{ fontSize: '0.7rem' }}>
                  +{row.tags.length - 2}
                </Label>
              )}
            </Stack>
          ) : (
            <Box component="span" sx={{ color: 'text.disabled' }}>
              -
            </Box>
          )}
        </TableCell>

        <TableCell align="right">
          <Stack direction="row" spacing={0.5} justifyContent="flex-end">
            {row.status !== 'done' && (
              <Tooltip title="Marcar como concluida">
                <IconButton color="success" onClick={onCompleteRow}>
                  <Iconify icon="solar:check-circle-bold" />
                </IconButton>
              </Tooltip>
            )}
            <IconButton color={popover.open ? 'inherit' : 'default'} onClick={popover.onOpen}>
              <Iconify icon="eva:more-vertical-fill" />
            </IconButton>
          </Stack>
        </TableCell>
      </TableRow>

      <CustomPopover
        open={popover.open}
        anchorEl={popover.anchorEl}
        onClose={popover.onClose}
        slotProps={{ arrow: { placement: 'right-top' } }}
      >
        <MenuList>
          <MenuItem component={RouterLink} href={editHref} onClick={popover.onClose}>
            <Iconify icon="solar:pen-bold" />
            Editar
          </MenuItem>

          <MenuItem
            onClick={() => {
              handleOpenConfirm();
              popover.onClose();
            }}
            sx={{ color: 'error.main' }}
          >
            <Iconify icon="solar:trash-bin-trash-bold" />
            Excluir
          </MenuItem>
        </MenuList>
      </CustomPopover>

      <ConfirmDialog
        open={openConfirm}
        onClose={handleCloseConfirm}
        title="Excluir Tarefa"
        content="Tem certeza que deseja excluir esta tarefa?"
        action={
          <Button variant="contained" color="error" onClick={onDeleteRow}>
            Excluir
          </Button>
        }
      />
    </>
  );
}
