import type { ICalendarEvent } from 'src/types/calendar';

import * as z from 'zod';
import { useCallback } from 'react';
import { uuidv4 } from 'minimal-shared/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, Controller } from 'react-hook-form';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import DialogActions from '@mui/material/DialogActions';

import { fIsAfter } from 'src/utils/format-time';

import { createEvent, updateEvent, deleteEvent } from 'src/actions/calendar';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { Form, Field } from 'src/components/hook-form';
import { ColorPicker } from 'src/components/color-utils';

// ----------------------------------------------------------------------

export type EventSchemaType = z.infer<typeof EventSchema>;

export const EventSchema = z.object({
  title: z
    .string()
    .min(1, { message: 'Título é obrigatório!' })
    .max(100, { message: 'Título deve ter menos de 100 caracteres' }),
  description: z
    .string()
    .optional()
    .default(''),
  // Not required
  color: z.string(),
  allDay: z.boolean(),
  start: z.union([z.string(), z.number()]),
  end: z.union([z.string(), z.number()]),
});

// ----------------------------------------------------------------------

type Props = {
  colorOptions: string[];
  onClose: () => void;
  currentEvent?: ICalendarEvent;
  isConnected?: boolean;
};

export function CalendarForm({ currentEvent, colorOptions, onClose, isConnected = true }: Props) {
  const methods = useForm({
    mode: 'all',
    resolver: zodResolver(EventSchema),
    defaultValues: currentEvent,
  });

  const {
    reset,
    watch,
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const values = watch();

  const dateError = fIsAfter(values.start, values.end);

  const onSubmit = handleSubmit(async (data) => {
    const eventData = {
      id: currentEvent?.id ? currentEvent?.id : uuidv4(),
      color: data?.color,
      title: data?.title,
      allDay: data?.allDay,
      description: data?.description || '',
      end: data?.end,
      start: data?.start,
    };

    try {
      if (!dateError) {
        if (currentEvent?.id) {
          await updateEvent(eventData);
          toast.success('Evento atualizado!');
        } else {
          await createEvent(eventData);
          toast.success('Evento criado!');
        }
        onClose();
        reset();
      }
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Erro ao salvar evento');
    }
  });

  const onDelete = useCallback(async () => {
    try {
      await deleteEvent(`${currentEvent?.id}`);
      toast.success('Evento excluído!');
      onClose();
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Erro ao excluir evento');
    }
  }, [currentEvent?.id, onClose]);

  if (!isConnected) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="warning" sx={{ mb: 2 }}>
          Conecte sua conta Google para criar ou editar eventos no calendário.
        </Alert>
        <DialogActions>
          <Button variant="outlined" color="inherit" onClick={onClose}>
            Fechar
          </Button>
        </DialogActions>
      </Box>
    );
  }

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <Scrollbar sx={{ p: 3, bgcolor: 'background.neutral' }}>
        <Stack spacing={3}>
          <Field.Text name="title" label="Título" />
          <Field.Text name="description" label="Descrição" multiline rows={3} />
          <Field.Switch name="allDay" label="Dia inteiro" />
          <Field.DateTimePicker name="start" label="Data de início" />
          <Field.DateTimePicker
            name="end"
            label="Data de término"
            slotProps={{
              textField: {
                error: dateError,
                helperText: dateError ? 'A data de término deve ser posterior à data de início' : null,
              },
            }}
          />

          <Controller
            name="color"
            control={control}
            render={({ field }) => (
              <ColorPicker
                value={field.value as string}
                onChange={(color) => field.onChange(color as string)}
                options={colorOptions}
              />
            )}
          />
        </Stack>
      </Scrollbar>

      <DialogActions sx={{ flexShrink: 0 }}>
        {!!currentEvent?.id && (
          <Tooltip title="Excluir evento">
            <IconButton color="error" onClick={onDelete} edge="start">
              <Iconify icon="solar:trash-bin-trash-bold" />
            </IconButton>
          </Tooltip>
        )}

        <Box component="span" sx={{ flexGrow: 1 }} />

        <Button variant="outlined" color="inherit" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" variant="contained" loading={isSubmitting} disabled={dateError}>
          {currentEvent?.id ? 'Salvar alterações' : 'Criar'}
        </Button>
      </DialogActions>
    </Form>
  );
}
