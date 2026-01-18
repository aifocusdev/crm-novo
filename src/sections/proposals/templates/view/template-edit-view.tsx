'use client';

import type { ProposalTemplate } from 'src/types/proposals';

import { useState, useEffect } from 'react';

import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';

import { proposalTemplatesService } from 'src/services/proposals';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { ProposalTemplateNewEditForm } from '../template-new-edit-form';

// ----------------------------------------------------------------------

type Props = {
  id: string;
};

export function ProposalTemplateEditView({ id }: Props) {
  const [template, setTemplate] = useState<ProposalTemplate | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTemplate = async () => {
      try {
        const data = await proposalTemplatesService.getById(id);
        setTemplate(data);
      } catch (error) {
        console.error('Error fetching template:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTemplate();
  }, [id]);

  if (loading) {
    return (
      <Container maxWidth="xl">
        <Typography>Carregando...</Typography>
      </Container>
    );
  }

  if (!template) {
    return (
      <Container maxWidth="xl">
        <Typography>Modelo nao encontrado</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl">
      <CustomBreadcrumbs
        heading="Editar Modelo"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Propostas', href: paths.dashboard.proposals.root },
          { name: 'Modelos', href: paths.dashboard.proposals.templates.root },
          { name: template.name },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <ProposalTemplateNewEditForm currentTemplate={template} />
    </Container>
  );
}
