'use client';

import type { Task, TaskInsert, TaskUpdate } from 'src/types/tasks';

import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { useMemo, useState, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import CardHeader from '@mui/material/CardHeader';
import LoadingButton from '@mui/lab/LoadingButton';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { tasksService } from 'src/services/tasks';
import { googleCalendarService } from 'src/services/google';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { Form, Field } from 'src/components/hook-form';

import { TASK_STATUS_OPTIONS, TASK_PRIORITY_OPTIONS } from 'src/types/tasks';

// ----------------------------------------------------------------------

const TaskSchema = z.object({
  title: z.string().min(1, 'Titulo e obrigatorio'),
  description: z.string().optional(),
  status: z.enum(['todo', 'in_progress', 'review', 'done', 'cancelled']),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  due_date: z.any().optional(),
  tags: z.array(z.string()).optional(),
});

type TaskSchemaType = z.infer<typeof TaskSchema>;

// ----------------------------------------------------------------------

type Props = {
  currentTask?: Task;
};

export function TaskNewEditForm({ currentTask }: Props) {
  const router = useRouter();
  const [isGoogleConnected, setIsGoogleConnected] = useState(false);
  const [connectionChecked, setConnectionChecked] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const checkConnection = async () => {
      try {
        const connected = await googleCalendarService.isConnected();
        if (isMounted) {
          setIsGoogleConnected(connected);
          setConnectionChecked(true);
        }
      } catch {
        if (isMounted) {
          setIsGoogleConnected(false);
          setConnectionChecked(true);
        }
      }
    };

    checkConnection();

    return () => {
      isMounted = false;
    };
  }, []);

  const defaultValues = useMemo<TaskSchemaType>(
    () => ({
      title: currentTask?.title || '',
      description: currentTask?.description || '',
      status: currentTask?.status || 'todo',
      priority: currentTask?.priority || 'medium',
      due_date: currentTask?.due_date || null,
      tags: currentTask?.tags || [],
    }),
    [currentTask]
  );

  const methods = useForm<TaskSchemaType>({
    resolver: zodResolver(TaskSchema),
    defaultValues,
  });

  const {
    reset,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const onSubmit = handleSubmit(async (data) => {
    try {
      if (currentTask) {
        await tasksService.update(currentTask.id, data as TaskUpdate);
        toast.success('Tarefa atualizada com sucesso!');
      } else {
        await tasksService.create(data as TaskInsert);
        toast.success('Tarefa criada com sucesso!');
      }
      router.push(paths.dashboard.tasks?.root || '/dashboard/tasks');
    } catch (error) {
      console.error(error);
      toast.error('Erro ao salvar tarefa');
    }
  });

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 8 }}>
          {/* Google Calendar Status */}
          {connectionChecked && (
            isGoogleConnected ? (
              <Alert
                severity="success"
                icon={<Iconify icon={'logos:google-calendar' as any} width={20} />}
                sx={{ mb: 3 }}
              >
                <Stack direction="row" alignItems="center" spacing={1}>
                  <span>Sincronizacao com Google Calendar ativa.</span>
                  {currentTask?.google_calendar_event_id && (
                    <Chip size="small" label="Evento criado" color="success" variant="soft" />
                  )}
                </Stack>
                {!currentTask && (
                  <span style={{ display: 'block', fontSize: '0.85em', marginTop: 4 }}>
                    Ao definir uma data de vencimento, a tarefa sera criada automaticamente no seu Google Calendar.
                  </span>
                )}
              </Alert>
            ) : (
              <Alert
                severity="warning"
                icon={<Iconify icon={'logos:google-calendar' as any} width={20} />}
                sx={{ mb: 3 }}
              >
                Google Calendar nao conectado. Faca login com Google para sincronizar suas tarefas com o calendario.
              </Alert>
            )
          )}

          <Card>
            <CardHeader title="Informacoes da Tarefa" />
            <Stack spacing={3} sx={{ p: 3 }}>
              <Field.Text name="title" label="Titulo" />

              <Field.Text
                name="description"
                label="Descricao"
                multiline
                rows={4}
              />

              <Box
                sx={{
                  display: 'grid',
                  gap: 3,
                  gridTemplateColumns: { xs: 'repeat(1, 1fr)', md: 'repeat(2, 1fr)' },
                }}
              >
                <Field.Select name="status" label="Status">
                  {TASK_STATUS_OPTIONS.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Field.Select>

                <Field.Select name="priority" label="Prioridade">
                  {TASK_PRIORITY_OPTIONS.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Field.Select>
              </Box>

              <Field.DatePicker name="due_date" label="Data de Vencimento" />

              <Field.Autocomplete
                name="tags"
                label="Tags"
                multiple
                freeSolo
                options={['Urgente', 'Importante', 'Reuniao', 'Ligacao', 'Email', 'Follow-up']}
                getOptionLabel={(option) => option}
                renderOption={(props, option) => (
                  <li {...props} key={option}>
                    {option}
                  </li>
                )}
              />
            </Stack>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ p: 3 }}>
            <Stack spacing={2}>
              <LoadingButton
                fullWidth
                type="submit"
                variant="contained"
                size="large"
                loading={isSubmitting}
              >
                {currentTask ? 'Salvar Alteracoes' : 'Criar Tarefa'}
              </LoadingButton>

              <Button
                fullWidth
                variant="outlined"
                size="large"
                onClick={() => router.push(paths.dashboard.tasks?.root || '/dashboard/tasks')}
              >
                Cancelar
              </Button>
            </Stack>
          </Card>
        </Grid>
      </Grid>
    </Form>
  );
}
