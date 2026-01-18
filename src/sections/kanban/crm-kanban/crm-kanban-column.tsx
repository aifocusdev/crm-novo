'use client';

import type { KanbanColumnWithCards } from 'src/types/kanban-crm';

import { useMemo } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import { alpha } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';

import { fCurrency } from 'src/utils/format-number';

import { Iconify } from 'src/components/iconify';

import { CrmKanbanCard } from './crm-kanban-card';

// ----------------------------------------------------------------------

type CrmKanbanColumnProps = {
  column: KanbanColumnWithCards;
  onAddCard?: () => void;
  onEditColumn?: () => void;
  onDeleteColumn?: () => void;
  onCardClick?: (cardId: string) => void;
};

export function CrmKanbanColumn({
  column,
  onAddCard,
  onEditColumn,
  onDeleteColumn,
  onCardClick,
}: CrmKanbanColumnProps) {
  const cardCount = column.cards?.length || 0;

  const totalValue = useMemo(() => {
    if (!column.cards) return 0;
    return column.cards.reduce((sum, card) => sum + (card.value || 0), 0);
  }, [column.cards]);

  const columnColor = column.color || '#9E9E9E';

  return (
    <Paper
      sx={{
        p: 2,
        width: 336,
        minWidth: 336,
        display: 'flex',
        flexDirection: 'column',
        bgcolor: (theme) => alpha(theme.palette.background.neutral, 0.4),
        borderTop: 3,
        borderColor: columnColor,
      }}
    >
      {/* Cabeçalho da Coluna */}
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
        <Box
          sx={{
            width: 12,
            height: 12,
            borderRadius: '50%',
            bgcolor: columnColor,
            flexShrink: 0,
          }}
        />
        <Typography variant="subtitle2" sx={{ flex: 1 }} noWrap>
          {column.name}
        </Typography>
        <Typography
          variant="caption"
          sx={{
            px: 1,
            py: 0.5,
            borderRadius: 1,
            bgcolor: (theme) => alpha(theme.palette.grey[500], 0.12),
            color: 'text.secondary',
          }}
        >
          {cardCount}
        </Typography>

        {onEditColumn && (
          <IconButton size="small" onClick={onEditColumn}>
            <Iconify icon="solar:pen-bold" width={16} />
          </IconButton>
        )}
      </Stack>

      {/* Valor Total */}
      {totalValue > 0 && (
        <Stack
          direction="row"
          alignItems="center"
          spacing={0.5}
          sx={{
            mb: 2,
            p: 1,
            borderRadius: 1,
            bgcolor: (theme) => alpha(theme.palette.success.main, 0.08),
          }}
        >
          <Iconify icon={'solar:dollar-bold' as any} width={16} color="success.main" />
          <Typography variant="subtitle2" color="success.main">
            {fCurrency(totalValue)}
          </Typography>
        </Stack>
      )}

      {/* Lista de Cards */}
      <Stack
        spacing={2}
        sx={{
          flex: 1,
          overflowY: 'auto',
          overflowX: 'hidden',
          minHeight: 200,
          maxHeight: 'calc(100vh - 300px)',
          pr: 0.5,
          '&::-webkit-scrollbar': {
            width: 6,
          },
          '&::-webkit-scrollbar-thumb': {
            borderRadius: 3,
            bgcolor: (theme) => alpha(theme.palette.grey[600], 0.48),
          },
        }}
      >
        {column.cards?.map((card) => (
          <CrmKanbanCard
            key={card.id}
            card={card}
            onClick={() => onCardClick?.(card.id)}
          />
        ))}

        {cardCount === 0 && (
          <Box
            sx={{
              py: 4,
              textAlign: 'center',
              color: 'text.disabled',
            }}
          >
            <Iconify icon={'solar:inbox-bold-duotone' as any} width={48} sx={{ mb: 1, opacity: 0.48 }} />
            <Typography variant="caption">Nenhum card</Typography>
          </Box>
        )}
      </Stack>

      {/* Botão Adicionar Card */}
      {onAddCard && (
        <Button
          fullWidth
          size="medium"
          color="inherit"
          startIcon={<Iconify icon="mingcute:add-line" />}
          onClick={onAddCard}
          sx={{
            mt: 2,
            borderStyle: 'dashed',
            borderColor: 'divider',
          }}
          variant="outlined"
        >
          Adicionar Card
        </Button>
      )}
    </Paper>
  );
}
