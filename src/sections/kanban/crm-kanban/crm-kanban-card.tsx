'use client';

import type { KanbanCardWithRelations } from 'src/types/kanban-crm';

import dayjs from 'dayjs';
import { useMemo } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import { alpha } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

import { fCurrency } from 'src/utils/format-number';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

type CrmKanbanCardProps = {
  card: KanbanCardWithRelations;
  onClick?: () => void;
};

export function CrmKanbanCard({ card, onClick }: CrmKanbanCardProps) {
  const priorityConfig = useMemo(
    () => ({
      urgent: { color: 'error' as const, icon: 'solar:double-alt-arrow-up-bold', label: 'Urgente' },
      high: { color: 'warning' as const, icon: 'solar:alt-arrow-up-bold', label: 'Alta' },
      medium: { color: 'info' as const, icon: 'solar:minus-circle-bold', label: 'Média' },
      low: { color: 'success' as const, icon: 'solar:alt-arrow-down-bold', label: 'Baixa' },
    }),
    []
  );

  const priority = card.priority ? priorityConfig[card.priority] : null;

  const isOverdue = useMemo(() => {
    if (!card.due_date) return false;
    return new Date(card.due_date) < new Date() && !card.completed_at;
  }, [card.due_date, card.completed_at]);

  const dueDateText = useMemo(() => {
    if (!card.due_date) return null;
    return dayjs(card.due_date).fromNow();
  }, [card.due_date]);

  return (
    <Card
      onClick={onClick}
      sx={{
        p: 2,
        cursor: 'pointer',
        transition: 'all 0.2s',
        '&:hover': {
          boxShadow: (theme) => theme.customShadows.z8,
          transform: 'translateY(-2px)',
        },
      }}
    >
      <Stack spacing={2}>
        {/* Título */}
        <Typography variant="subtitle2" noWrap>
          {card.title}
        </Typography>

        {/* Empresa */}
        {card.company && (
          <Stack direction="row" alignItems="center" spacing={1}>
            <Avatar
              src={card.company.logo_url || undefined}
              sx={{
                width: 24,
                height: 24,
                bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08),
                color: 'primary.main',
                fontSize: 12,
              }}
            >
              {card.company.name.charAt(0).toUpperCase()}
            </Avatar>
            <Typography variant="caption" color="text.secondary" noWrap>
              {card.company.name}
            </Typography>
          </Stack>
        )}

        {/* Valor e Prioridade */}
        <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap">
          {card.value && (
            <Chip
              size="small"
              icon={<Iconify icon={'solar:dollar-bold' as any} width={16} />}
              label={fCurrency(card.value)}
              color="success"
              variant="soft"
            />
          )}

          {priority && (
            <Chip
              size="small"
              icon={<Iconify icon={priority.icon as any} width={16} />}
              label={priority.label}
              color={priority.color}
              variant="soft"
            />
          )}
        </Stack>

        {/* Data de Vencimento */}
        {card.due_date && (
          <Stack direction="row" alignItems="center" spacing={0.5}>
            <Iconify
              icon={'solar:calendar-bold' as any}
              width={16}
              sx={{
                color: isOverdue ? 'error.main' : 'text.secondary',
              }}
            />
            <Typography
              variant="caption"
              sx={{
                color: isOverdue ? 'error.main' : 'text.secondary',
              }}
            >
              {dueDateText}
            </Typography>
          </Stack>
        )}

        {/* Tags */}
        {card.tags && card.tags.length > 0 && (
          <Stack direction="row" spacing={0.5} flexWrap="wrap">
            {card.tags.slice(0, 3).map((tag) => (
              <Chip
                key={tag}
                size="small"
                label={tag}
                variant="outlined"
                sx={{ height: 20, fontSize: 10 }}
              />
            ))}
            {card.tags.length > 3 && (
              <Typography variant="caption" color="text.disabled">
                +{card.tags.length - 3}
              </Typography>
            )}
          </Stack>
        )}

        {/* Rodapé: Atribuído */}
        {card.owner_id && (
          <Box sx={{ pt: 0.5 }}>
            <Avatar
              sx={{
                width: 24,
                height: 24,
                bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08),
                color: 'primary.main',
                fontSize: 12,
              }}
            >
              U
            </Avatar>
          </Box>
        )}
      </Stack>
    </Card>
  );
}
