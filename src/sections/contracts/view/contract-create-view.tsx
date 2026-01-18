'use client';

import Container from '@mui/material/Container';

import { paths } from 'src/routes/paths';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { ContractNewEditForm } from '../contract-new-edit-form';

// ----------------------------------------------------------------------

export function ContractCreateView() {
  return (
    <Container maxWidth="xl">
      <CustomBreadcrumbs
        heading="Novo Contrato"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Contratos', href: paths.dashboard.contracts.root },
          { name: 'Novo Contrato' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <ContractNewEditForm />
    </Container>
  );
}
