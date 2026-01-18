'use client';

import type { Task } from 'src/types/tasks';

import { useState, useEffect, useCallback } from 'react';

import Container from '@mui/material/Container';
import CircularProgress from '@mui/material/CircularProgress';

import { paths } from 'src/routes/paths';

import { tasksService } from 'src/services/tasks';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { TaskNewEditForm } from '../task-new-edit-form';

// ----------------------------------------------------------------------

type Props = {
  id: string;
};

export function TaskEditView({ id }: Props) {
  const [currentTask, setCurrentTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchTask = useCallback(async () => {
    try {
      setLoading(true);
      const task = await tasksService.getById(id);
      setCurrentTask(task);
    } catch (error) {
      console.error('Error fetching task:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchTask();
  }, [fetchTask]);

  if (loading) {
    return (
      <Container maxWidth="xl" sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="xl">
      <CustomBreadcrumbs
        heading="Editar Tarefa"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Tarefas', href: paths.dashboard.tasks?.root || '/dashboard/tasks' },
          { name: currentTask?.title || 'Editar' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      {currentTask && <TaskNewEditForm currentTask={currentTask} />}
    </Container>
  );
}
