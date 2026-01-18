'use client';

import Container from '@mui/material/Container';

import { paths } from 'src/routes/paths';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { TransactionNewEditForm } from '../transaction-new-edit-form';

// ----------------------------------------------------------------------

export function TransactionCreateView() {
  return (
    <Container maxWidth="xl">
      <CustomBreadcrumbs
        heading="Nova Transação"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Financeiro', href: paths.dashboard.financial.root },
          { name: 'Transações', href: paths.dashboard.financial.transactions.root },
          { name: 'Nova Transação' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <TransactionNewEditForm />
    </Container>
  );
}
