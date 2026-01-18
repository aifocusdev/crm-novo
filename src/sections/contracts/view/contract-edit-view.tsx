'use client';

import type { Contract } from 'src/types/contracts';

import { useState, useEffect, useCallback } from 'react';

import Container from '@mui/material/Container';
import CircularProgress from '@mui/material/CircularProgress';

import { paths } from 'src/routes/paths';

import { contractsService } from 'src/services/contracts';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { ContractNewEditForm } from '../contract-new-edit-form';

// ----------------------------------------------------------------------

type Props = {
  id: string;
};

export function ContractEditView({ id }: Props) {
  const [currentContract, setCurrentContract] = useState<Contract | null>(null as any);
  const [loading, setLoading] = useState(true);

  const fetchContract = useCallback(async () => {
    try {
      setLoading(true);
      const contract = await contractsService.getById(id);
      setCurrentContract(contract as any);
    } catch (error) {
      console.error('Error fetching contract:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchContract();
  }, [fetchContract]);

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
        heading="Editar Contrato"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Contratos', href: paths.dashboard.contracts.root },
          { name: currentContract?.title || 'Editar' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      {currentContract && <ContractNewEditForm currentContract={currentContract} />}
    </Container>
  );
}
