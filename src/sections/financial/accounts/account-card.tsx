'use client';

import type { FinancialAccount } from 'src/types/financial';

import { useBoolean, usePopover } from 'minimal-shared/hooks';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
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
  account: FinancialAccount;
  onEdit: () => void;
  onDelete: () => void;
};

export function AccountCard({ account, onEdit, onDelete }: Props) {
  const confirm = useBoolean();
  const popover = usePopover();

  const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: account.currency || 'BRL',
    }).format(value);

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'checking':
        return 'Conta Corrente';
      case 'savings':
        return 'Poupança';
      case 'credit_card':
        return 'Cartão de Crédito';
      case 'cash':
        return 'Dinheiro';
      case 'investment':
        return 'Investimento';
      default:
        return type;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'checking':
        return 'mdi:bank';
      case 'savings':
        return 'mdi:piggy-bank';
      case 'credit_card':
        return 'mdi:credit-card';
      case 'cash':
        return 'mdi:cash';
      case 'investment':
        return 'mdi:chart-line';
      default:
        return 'mdi:wallet';
    }
  };

  const getTypeColor = (type: string | null) => {
    switch (type) {
      case 'checking':
        return 'primary';
      case 'savings':
        return 'success';
      case 'credit_card':
        return 'warning';
      case 'cash':
        return 'info';
      case 'investment':
        return 'secondary';
      default:
        return 'default';
    }
  };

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
                  bgcolor: (theme) => `${getTypeColor(account.type)}.lighter`,
                }}
              >
                <Iconify
                  icon={getTypeIcon(account.type || '') as any}
                  sx={{ color: `${getTypeColor(account.type)}.main` }}
                  width={24}
                />
              </Box>
              <Box>
                <Typography variant="h6">{account.name}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {account.bank_name || getTypeLabel(account.type || '')}
                </Typography>
              </Box>
            </Box>

            <IconButton color={popover.open ? 'inherit' : 'default'} onClick={popover.onOpen}>
              <Iconify icon="eva:more-vertical-fill" />
            </IconButton>
          </Box>

          <Box>
            <Typography variant="caption" color="text.secondary">
              Saldo Atual
            </Typography>
            <Typography variant="h4" sx={{ mt: 0.5 }}>
              {formatCurrency(Number(account.current_balance || 0))}
            </Typography>
          </Box>

          {account.account_number && (
            <Box>
              <Typography variant="caption" color="text.secondary">
                Conta: {account.account_number}
              </Typography>
            </Box>
          )}

          <Box sx={{ display: 'flex', gap: 1 }}>
            <Chip label={getTypeLabel(account.type || '')} size="small" variant="soft" />
            {account.is_active ? (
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
        content="Tem certeza que deseja deletar esta conta?"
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
