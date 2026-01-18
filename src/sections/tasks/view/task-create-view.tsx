'use client';

import Container from '@mui/material/Container';

import { paths } from 'src/routes/paths';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { TaskNewEditForm } from '../task-new-edit-form';

// ----------------------------------------------------------------------

export function TaskCreateView() {
  return (
    <Container maxWidth="xl">
      <CustomBreadcrumbs
        heading="Nova Tarefa"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Tarefas', href: paths.dashboard.tasks?.root || '/dashboard/tasks' },
          { name: 'Nova Tarefa' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <TaskNewEditForm />
    </Container>
  );
}
