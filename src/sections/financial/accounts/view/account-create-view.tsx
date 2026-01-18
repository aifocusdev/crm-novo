'use client';

import Container from '@mui/material/Container';

import { paths } from 'src/routes/paths';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { AccountNewEditForm } from '../account-new-edit-form';

// ----------------------------------------------------------------------

export function AccountCreateView() {
  return (
    <Container maxWidth="xl">
      <CustomBreadcrumbs
        heading="Nova Conta"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Financeiro', href: paths.dashboard.financial.root },
          { name: 'Contas', href: paths.dashboard.financial.accounts.root },
          { name: 'Nova Conta' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <AccountNewEditForm />
    </Container>
  );
}
