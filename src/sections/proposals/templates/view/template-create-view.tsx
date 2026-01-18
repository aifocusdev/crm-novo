'use client';

import Container from '@mui/material/Container';

import { paths } from 'src/routes/paths';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { ProposalTemplateNewEditForm } from '../template-new-edit-form';

// ----------------------------------------------------------------------

export function ProposalTemplateCreateView() {
  return (
    <Container maxWidth="xl">
      <CustomBreadcrumbs
        heading="Novo Modelo de Proposta"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Propostas', href: paths.dashboard.proposals.root },
          { name: 'Modelos', href: paths.dashboard.proposals.templates.root },
          { name: 'Novo Modelo' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <ProposalTemplateNewEditForm />
    </Container>
  );
}
