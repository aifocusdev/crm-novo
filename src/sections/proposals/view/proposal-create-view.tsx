'use client';

import Container from '@mui/material/Container';

import { paths } from 'src/routes/paths';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { ProposalNewEditForm } from '../proposal-new-edit-form';

// ----------------------------------------------------------------------

export function ProposalCreateView() {
  return (
    <Container maxWidth="xl">
      <CustomBreadcrumbs
        heading="Nova Proposta"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Propostas', href: paths.dashboard.proposals.root },
          { name: 'Nova Proposta' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <ProposalNewEditForm />
    </Container>
  );
}
