'use client';

import type { FinancialCategory } from 'src/types/financial';

import { useBoolean, usePopover } from 'minimal-shared/hooks';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import MenuItem from '@mui/material/MenuItem';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { ConfirmDialog } from 'src/components/custom-dialog';
import { CustomPopover } from 'src/components/custom-popover';

// ----------------------------------------------------------------------

type Props = {
  category: FinancialCategory;
  onEdit: () => void;
  onDelete: () => void;
};

export function CategoryCard({ category, onEdit, onDelete }: Props) {
  const confirm = useBoolean();
  const popover = usePopover();

  const getTypeLabel = (type: string) => type === 'income' ? 'Receita' : 'Despesa';

  const getTypeColor = (type: string) => type === 'income' ? 'success' : 'error';

  return (
    <>
      <Card sx={{ p: 3, position: 'relative' }}>
        <Stack spacing={2}>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: 1.5,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: category.color || 'grey.300',
                }}
              >
                <Iconify
                  icon={(category.icon || 'mdi:tag') as any}
                  sx={{ color: 'white' }}
                  width={24}
                />
              </Box>
              <Box>
                <Typography variant="h6">{category.name}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {getTypeLabel(category.type)}
                </Typography>
              </Box>
            </Box>

            <IconButton color={popover.open ? 'inherit' : 'default'} onClick={popover.onOpen}>
              <Iconify icon="eva:more-vertical-fill" />
            </IconButton>
          </Box>

          <Box sx={{ display: 'flex', gap: 1 }}>
            <Label color={getTypeColor(category.type)} variant="soft">
              {getTypeLabel(category.type)}
            </Label>
            {category.is_active ? (
              <Label color="success" variant="soft">
                Ativa
              </Label>
            ) : (
              <Label color="default" variant="soft">
                Inativa
              </Label>
            )}
          </Box>
        </Stack>
      </Card>

      <CustomPopover
        open={popover.open}
        anchorEl={popover.anchorEl}
        onClose={popover.onClose}
        slotProps={{ arrow: { placement: 'right-top' } }}
      >
        <MenuItem
          onClick={() => {
            onEdit();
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
        content="Tem certeza que deseja deletar esta categoria?"
        action={
          <Box sx={{ display: 'flex', gap: 1 }}>
            <IconButton onClick={confirm.onFalse}>Cancelar</IconButton>
            <IconButton
              color="error"
              onClick={() => {
                onDelete();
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
