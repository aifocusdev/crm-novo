'use client';

import type { Company } from 'src/types/crm';
import type { KanbanCard, KanbanColumn, CardPriority } from 'src/types/kanban-crm';

import dayjs from 'dayjs';
import { toast } from 'sonner';
import { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import DialogTitle from '@mui/material/DialogTitle';
import Autocomplete from '@mui/material/Autocomplete';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import InputAdornment from '@mui/material/InputAdornment';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';

import { companiesApi } from 'src/services/crm';
import { cardsApi, columnsApi } from 'src/services/kanban';

// ----------------------------------------------------------------------

type CardFormData = {
  title: string;
  description: string;
  column_id: string;
  company_id: string;
  value: number | null;
  priority: CardPriority | null;
  due_date: Date | null;
  tags: string[];
};

type CrmKanbanCardModalProps = {
  open: boolean;
  onClose: () => void;
  pipelineId: string;
  columnId?: string;
  card?: KanbanCard | null;
  onSuccess?: () => void;
};

const PRIORITIES: { value: CardPriority; label: string; color: string }[] = [
  { value: 'low', label: 'Baixa', color: '#4CAF50' },
  { value: 'medium', label: 'Média', color: '#2196F3' },
  { value: 'high', label: 'Alta', color: '#FF9800' },
  { value: 'urgent', label: 'Urgente', color: '#F44336' },
];

const COMMON_TAGS = [
  'Quente',
  'Frio',
  'Follow-up',
  'Proposta',
  'Negociação',
  'Perdido',
  'Ganho',
  'VIP',
  'Novo',
  'Retorno',
];

export function CrmKanbanCardModal({
  open,
  onClose,
  pipelineId,
  columnId,
  card,
  onSuccess,
}: CrmKanbanCardModalProps) {
  const isEdit = !!card;

  const [columns, setColumns] = useState<KanbanColumn[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CardFormData>({
    defaultValues: {
      title: card?.title || '',
      description: card?.description || '',
      column_id: card?.column_id || columnId || '',
      company_id: card?.company_id || '',
      value: card?.value || null,
      priority: card?.priority || 'medium',
      due_date: card?.due_date ? new Date(card.due_date) : null,
      tags: card?.tags || [],
    },
  });

  useEffect(() => {
    if (open) {
      loadInitialData();
    }
  }, [open, pipelineId]);

  const loadInitialData = async () => {
    try {
      setLoadingData(true);
      const [columnsData, companiesData] = await Promise.all([
        columnsApi.listByPipeline(pipelineId),
        companiesApi.list(),
      ]);
      setColumns(columnsData);
      setCompanies(companiesData);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      toast.error('Erro ao carregar dados');
    } finally {
      setLoadingData(false);
    }
  };

  const onSubmit = async (data: CardFormData) => {
    try {
      if (isEdit && card) {
        await cardsApi.update(card.id, {
          title: data.title,
          description: data.description,
          column_id: data.column_id,
          company_id: data.company_id || null,
          value: data.value,
          priority: data.priority,
          due_date: data.due_date?.toISOString() || null,
          tags: data.tags,
        });
        toast.success('Card atualizado com sucesso!');
      } else {
        // Buscar última posição na coluna
        const cardsInColumn = await cardsApi.listByColumn(data.column_id);
        const maxPosition = Math.max(...cardsInColumn.map((c) => c.position || 0), -1);

        await cardsApi.create({
          pipeline_id: pipelineId,
          column_id: data.column_id,
          title: data.title,
          description: data.description,
          company_id: data.company_id || null,
          value: data.value,
          priority: data.priority,
          due_date: data.due_date?.toISOString() || null,
          tags: data.tags,
          position: maxPosition + 1,
          is_archived: false,
        });
        toast.success('Card criado com sucesso!');
      }

      onSuccess?.();
      onClose();
    } catch (error) {
      console.error('Erro ao salvar card:', error);
      toast.error('Erro ao salvar card');
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{isEdit ? 'Editar Card' : 'Novo Card'}</DialogTitle>

      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          <Stack spacing={3}>
            {/* Título */}
            <TextField
              fullWidth
              label="Título"
              {...register('title', { required: 'Título é obrigatório' })}
              error={!!errors.title}
              helperText={errors.title?.message}
            />

            {/* Descrição */}
            <TextField
              fullWidth
              multiline
              rows={4}
              label="Descrição"
              {...register('description')}
              placeholder="Descreva os detalhes deste card..."
            />

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              {/* Coluna */}
              <TextField
                select
                fullWidth
                label="Estágio"
                {...register('column_id', { required: 'Estágio é obrigatório' })}
                error={!!errors.column_id}
                helperText={errors.column_id?.message}
                disabled={loadingData}
              >
                {columns.map((col) => (
                  <MenuItem key={col.id} value={col.id}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box
                        sx={{
                          width: 12,
                          height: 12,
                          borderRadius: '50%',
                          bgcolor: col.color || '#9E9E9E',
                        }}
                      />
                      {col.name}
                    </Box>
                  </MenuItem>
                ))}
              </TextField>

              {/* Prioridade */}
              <TextField
                select
                fullWidth
                label="Prioridade"
                {...register('priority')}
                defaultValue="medium"
              >
                {PRIORITIES.map((priority) => (
                  <MenuItem key={priority.value} value={priority.value}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box
                        sx={{
                          width: 12,
                          height: 12,
                          borderRadius: '50%',
                          bgcolor: priority.color,
                        }}
                      />
                      {priority.label}
                    </Box>
                  </MenuItem>
                ))}
              </TextField>
            </Stack>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              {/* Empresa */}
              <Controller
                name="company_id"
                control={control}
                render={({ field }) => (
                  <Autocomplete
                    {...field}
                    fullWidth
                    options={companies}
                    getOptionLabel={(option) =>
                      typeof option === 'string'
                        ? companies.find((c) => c.id === option)?.name || ''
                        : option.name
                    }
                    value={companies.find((c) => c.id === field.value) || null}
                    onChange={(_, newValue) => {
                      field.onChange(newValue?.id || '');
                    }}
                    loading={loadingData}
                    renderInput={(params) => (
                      <TextField {...params} label="Empresa" placeholder="Selecione uma empresa" />
                    )}
                  />
                )}
              />

              {/* Valor */}
              <TextField
                fullWidth
                type="number"
                label="Valor"
                {...register('value', { valueAsNumber: true })}
                InputProps={{
                  startAdornment: <InputAdornment position="start">R$</InputAdornment>,
                }}
              />
            </Stack>

            {/* Data de Vencimento */}
            <Controller
              name="due_date"
              control={control}
              render={({ field }) => (
                <DatePicker
                  label="Data de Vencimento"
                  value={field.value ? dayjs(field.value) : null}
                  onChange={(newValue) => field.onChange(newValue ? newValue.toDate() : null)}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                    },
                  }}
                />
              )}
            />

            {/* Tags */}
            <Controller
              name="tags"
              control={control}
              render={({ field }) => (
                <Autocomplete
                  {...field}
                  multiple
                  freeSolo
                  options={COMMON_TAGS}
                  value={field.value || []}
                  onChange={(_, newValue) => {
                    field.onChange(newValue);
                  }}
                  renderTags={(value, getTagProps) =>
                    value.map((option, index) => (
                      <Chip
                        {...getTagProps({ index })}
                        key={option}
                        label={option}
                        size="small"
                      />
                    ))
                  }
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Tags"
                      placeholder="Digite e pressione Enter para adicionar"
                    />
                  )}
                />
              )}
            />

            {/* Informações adicionais */}
            {isEdit && card && (
              <Box
                sx={{
                  p: 2,
                  borderRadius: 1,
                  bgcolor: (theme) => theme.palette.background.neutral,
                }}
              >
                <Typography variant="caption" color="text.secondary">
                  Criado em: {new Date(card.created_at).toLocaleString('pt-BR')}
                </Typography>
                {card.updated_at && (
                  <Typography variant="caption" color="text.secondary" display="block">
                    Atualizado em: {new Date(card.updated_at).toLocaleString('pt-BR')}
                  </Typography>
                )}
              </Box>
            )}
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button onClick={onClose} color="inherit">
            Cancelar
          </Button>
          <LoadingButton type="submit" variant="contained" loading={isSubmitting}>
            {isEdit ? 'Salvar' : 'Criar'}
          </LoadingButton>
        </DialogActions>
      </form>
    </Dialog>
  );
}
