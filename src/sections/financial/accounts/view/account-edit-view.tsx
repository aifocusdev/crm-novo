'use client';

import type { FinancialAccount } from 'src/types/financial';

import { useState, useEffect } from 'react';

import Container from '@mui/material/Container';

import { paths } from 'src/routes/paths';

import { financialAccountsApi } from 'src/services/financial';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { AccountNewEditForm } from '../account-new-edit-form';

// ----------------------------------------------------------------------

type Props = {
  id: string;
};

export function AccountEditView({ id }: Props) {
  const [account, setAccount] = useState<FinancialAccount | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAccount = async () => {
      try {
        const data = await financialAccountsApi.getById(id);
        setAccount(data);
      } catch (error) {
        console.error('Error fetching account:', error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchAccount();
    }
  }, [id]);

  if (loading) {
    return <div>Carregando...</div>;
  }

  return (
    <Container maxWidth="xl">
      <CustomBreadcrumbs
        heading="Editar Conta"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Financeiro', href: paths.dashboard.financial.root },
          { name: 'Contas', href: paths.dashboard.financial.accounts.root },
          { name: 'Editar' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      {account && <AccountNewEditForm currentAccount={account} />}
    </Container>
  );
}
