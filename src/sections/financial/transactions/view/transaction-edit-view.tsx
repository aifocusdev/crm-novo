'use client';

import type { FinancialTransaction } from 'src/types/financial';

import { useState, useEffect } from 'react';

import Container from '@mui/material/Container';

import { paths } from 'src/routes/paths';

import { financialTransactionsApi } from 'src/services/financial';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { TransactionNewEditForm } from '../transaction-new-edit-form';

// ----------------------------------------------------------------------

type Props = {
  id: string;
};

export function TransactionEditView({ id }: Props) {
  const [transaction, setTransaction] = useState<FinancialTransaction | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTransaction = async () => {
      try {
        const data = await financialTransactionsApi.getById(id);
        setTransaction(data);
      } catch (error) {
        console.error('Error fetching transaction:', error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchTransaction();
    }
  }, [id]);

  if (loading) {
    return <div>Carregando...</div>;
  }

  return (
    <Container maxWidth="xl">
      <CustomBreadcrumbs
        heading="Editar Transação"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Financeiro', href: paths.dashboard.financial.root },
          { name: 'Transações', href: paths.dashboard.financial.transactions.root },
          { name: 'Editar' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      {transaction && <TransactionNewEditForm currentTransaction={transaction} />}
    </Container>
  );
}
