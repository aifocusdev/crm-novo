'use client';

import type { Proposal } from 'src/types/proposals';

import { useState, useEffect, useCallback } from 'react';

import Container from '@mui/material/Container';
import CircularProgress from '@mui/material/CircularProgress';

import { paths } from 'src/routes/paths';

import { proposalsService } from 'src/services/proposals';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { ProposalNewEditForm } from '../proposal-new-edit-form';

// ----------------------------------------------------------------------

type Props = {
  id: string;
};

export function ProposalEditView({ id }: Props) {
  const [currentProposal, setCurrentProposal] = useState<Proposal | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProposal = useCallback(async () => {
    try {
      setLoading(true);
      const proposal = await proposalsService.getById(id);
      setCurrentProposal(proposal as Proposal | null);
    } catch (error) {
      console.error('Error fetching proposal:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProposal();
  }, [fetchProposal]);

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
        heading="Editar Proposta"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Propostas', href: paths.dashboard.proposals.root },
          { name: currentProposal?.title || 'Editar' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      {currentProposal && <ProposalNewEditForm currentProposal={currentProposal} />}
    </Container>
  );
}
