'use client';

import Container from '@mui/material/Container';

import { paths } from 'src/routes/paths';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { TemplateNewEditForm } from '../template-new-edit-form';

// ----------------------------------------------------------------------

export function TemplateCreateView() {
  return (
    <Container maxWidth="xl">
      <CustomBreadcrumbs
        heading="Novo Modelo de Contrato"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Contratos', href: paths.dashboard.contracts.root },
          { name: 'Modelos', href: paths.dashboard.contracts.templates.root },
          { name: 'Novo Modelo' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <TemplateNewEditForm />
    </Container>
  );
}
