'use client';

import type { KanbanColumn, KanbanColumnInsert } from 'src/types/kanban-crm';

import { toast } from 'sonner';
import { useForm } from 'react-hook-form';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import LoadingButton from '@mui/lab/LoadingButton';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import FormControlLabel from '@mui/material/FormControlLabel';

import { columnsApi } from 'src/services/kanban';

// ----------------------------------------------------------------------

type StageFormData = {
  name: string;
  color: string;
  is_final_stage: boolean;
};

type CrmKanbanStageModalProps = {
  open: boolean;
  onClose: () => void;
  pipelineId: string;
  stage?: KanbanColumn | null;
  onSuccess?: () => void;
};

const COLORS = [
  '#9E9E9E',
  '#F44336',
  '#E91E63',
  '#9C27B0',
  '#673AB7',
  '#3F51B5',
  '#2196F3',
  '#03A9F4',
  '#00BCD4',
  '#009688',
  '#4CAF50',
  '#8BC34A',
  '#CDDC39',
  '#FFEB3B',
  '#FFC107',
  '#FF9800',
  '#FF5722',
  '#795548',
  '#607D8B',
];

export function CrmKanbanStageModal({
  open,
  onClose,
  pipelineId,
  stage,
  onSuccess,
}: CrmKanbanStageModalProps) {
  const isEdit = !!stage;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<StageFormData>({
    defaultValues: {
      name: stage?.name || '',
      color: stage?.color || '#2196F3',
      is_final_stage: stage?.is_final_stage || false,
    },
  });

  const selectedColor = watch('color');

  const onSubmit = async (data: StageFormData) => {
    try {
      if (isEdit && stage) {
        await columnsApi.update(stage.id, {
          name: data.name,
          color: data.color,
          is_final_stage: data.is_final_stage,
        });
        toast.success('Estágio atualizado com sucesso!');
      } else {
        // Buscar última posição
        const columns = await columnsApi.listByPipeline(pipelineId);
        const maxPosition = Math.max(...columns.map((col) => col.position), -1);

        const newStage: KanbanColumnInsert = {
          pipeline_id: pipelineId,
          name: data.name,
          color: data.color,
          position: maxPosition + 1,
          is_final_stage: data.is_final_stage,
        };

        await columnsApi.create(newStage);
        toast.success('Estágio criado com sucesso!');
      }

      onSuccess?.();
      onClose();
    } catch (error) {
      console.error('Erro ao salvar estágio:', error);
      toast.error('Erro ao salvar estágio');
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{isEdit ? 'Editar Estágio' : 'Novo Estágio'}</DialogTitle>

      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          <Stack spacing={3}>
            {/* Nome */}
            <TextField
              fullWidth
              label="Nome do Estágio"
              {...register('name', { required: 'Nome é obrigatório' })}
              error={!!errors.name}
              helperText={errors.name?.message}
            />

            {/* Cor */}
            <Box>
              <Box sx={{ mb: 2 }}>Nome do Estágio</Box>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(40px, 1fr))',
                  gap: 1,
                }}
              >
                {COLORS.map((color) => (
                  <Box
                    key={color}
                    onClick={() => setValue('color', color)}
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: 1,
                      bgcolor: color,
                      cursor: 'pointer',
                      border: 2,
                      borderColor: selectedColor === color ? 'text.primary' : 'transparent',
                      transition: 'all 0.2s',
                      '&:hover': {
                        transform: 'scale(1.1)',
                      },
                    }}
                  />
                ))}
              </Box>
            </Box>

            {/* Estágio Final */}
            <FormControlLabel
              control={
                <Switch {...register('is_final_stage')} defaultChecked={stage?.is_final_stage} />
              }
              label="Marcar como estágio final"
            />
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
