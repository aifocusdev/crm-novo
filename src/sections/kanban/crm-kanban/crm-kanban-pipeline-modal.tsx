'use client';

import type { PipelineType, KanbanPipeline } from 'src/types/kanban-crm';

import { toast } from 'sonner';
import { useForm } from 'react-hook-form';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import LoadingButton from '@mui/lab/LoadingButton';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

import { pipelinesApi, PIPELINE_TEMPLATES } from 'src/services/kanban';

// ----------------------------------------------------------------------

type PipelineFormData = {
  name: string;
  description: string;
  type: PipelineType;
  color: string;
  icon: string;
  template?: string;
};

type CrmKanbanPipelineModalProps = {
  open: boolean;
  onClose: () => void;
  organizationId: string;
  pipeline?: KanbanPipeline | null;
  onSuccess?: () => void;
};

const COLORS = [
  { value: '#4CAF50', label: 'Verde' },
  { value: '#2196F3', label: 'Azul' },
  { value: '#FF9800', label: 'Laranja' },
  { value: '#9C27B0', label: 'Roxo' },
  { value: '#F44336', label: 'Vermelho' },
  { value: '#00BCD4', label: 'Ciano' },
  { value: '#E91E63', label: 'Rosa' },
  { value: '#795548', label: 'Marrom' },
];

const ICONS = [
  { value: 'solar:dollar-bold', label: 'Dólar' },
  { value: 'solar:chart-bold', label: 'Gráfico' },
  { value: 'solar:users-group-rounded-bold', label: 'Usuários' },
  { value: 'solar:headphones-bold', label: 'Suporte' },
  { value: 'solar:rocket-bold', label: 'Foguete' },
  { value: 'solar:star-bold', label: 'Estrela' },
  { value: 'solar:bag-bold', label: 'Sacola' },
  { value: 'solar:checklist-bold', label: 'Lista' },
];

const TYPES: { value: PipelineType; label: string }[] = [
  { value: 'sales', label: 'Vendas' },
  { value: 'support', label: 'Suporte' },
  { value: 'recruitment', label: 'Recrutamento' },
  { value: 'custom', label: 'Customizado' },
];

export function CrmKanbanPipelineModal({
  open,
  onClose,
  organizationId,
  pipeline,
  onSuccess,
}: CrmKanbanPipelineModalProps) {
  const isEdit = !!pipeline;

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<PipelineFormData>({
    defaultValues: {
      name: pipeline?.name || '',
      description: pipeline?.description || '',
      type: pipeline?.type || 'custom',
      color: pipeline?.color || '#4CAF50',
      icon: pipeline?.icon || 'solar:dollar-bold',
      template: '',
    },
  });

  const selectedType = watch('type');
  const showTemplates = !isEdit && selectedType !== 'custom';

  const onSubmit = async (data: PipelineFormData) => {
    try {
      if (isEdit && pipeline) {
        await pipelinesApi.update(pipeline.id, {
          name: data.name,
          description: data.description,
          type: data.type,
          color: data.color,
          icon: data.icon,
        });
        toast.success('Pipeline atualizado com sucesso!');
      } else {
        // Se selecionou um template
        if (data.template && data.template !== 'custom') {
          const template = PIPELINE_TEMPLATES[data.template];
          await pipelinesApi.createFromTemplate(template, organizationId);
        } else {
          // Criar pipeline vazio
          await pipelinesApi.create({
            name: data.name,
            description: data.description,
            type: data.type,
            color: data.color,
            icon: data.icon,
            is_active: true,
          });
        }
        toast.success('Pipeline criado com sucesso!');
      }

      onSuccess?.();
      onClose();
    } catch (error) {
      console.error('Erro ao salvar pipeline:', error);
      toast.error('Erro ao salvar pipeline');
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{isEdit ? 'Editar Pipeline' : 'Novo Pipeline'}</DialogTitle>

      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          <Stack spacing={3}>
            {/* Tipo */}
            <TextField
              select
              fullWidth
              label="Tipo"
              {...register('type')}
              defaultValue={pipeline?.type || 'custom'}
            >
              {TYPES.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>

            {/* Template (apenas para novo) */}
            {showTemplates && (
              <TextField
                select
                fullWidth
                label="Template"
                {...register('template')}
                helperText="Escolha um template pronto ou crie do zero"
              >
                <MenuItem value="custom">Criar do zero</MenuItem>
                {Object.entries(PIPELINE_TEMPLATES)
                  .filter(([key]) => key === selectedType)
                  .map(([key, template]) => (
                    <MenuItem key={key} value={key}>
                      {template.name} - {template.description}
                    </MenuItem>
                  ))}
              </TextField>
            )}

            {/* Nome */}
            <TextField
              fullWidth
              label="Nome do Pipeline"
              {...register('name', { required: 'Nome é obrigatório' })}
              error={!!errors.name}
              helperText={errors.name?.message}
            />

            {/* Descrição */}
            <TextField
              fullWidth
              multiline
              rows={3}
              label="Descrição"
              {...register('description')}
            />

            {/* Cor */}
            <TextField select fullWidth label="Cor" {...register('color')}>
              {COLORS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box
                      sx={{
                        width: 20,
                        height: 20,
                        borderRadius: '50%',
                        bgcolor: option.value,
                      }}
                    />
                    {option.label}
                  </Box>
                </MenuItem>
              ))}
            </TextField>

            {/* Ícone */}
            <TextField select fullWidth label="Ícone" {...register('icon')}>
              {ICONS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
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
