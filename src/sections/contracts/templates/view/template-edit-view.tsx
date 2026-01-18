'use client';

import type { ContractTemplate } from 'src/types/contracts';

import { useState, useEffect } from 'react';

import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';

import { contractTemplatesService } from 'src/services/contracts';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { TemplateNewEditForm } from '../template-new-edit-form';

// ----------------------------------------------------------------------

type Props = {
  id: string;
};

export function TemplateEditView({ id }: Props) {
  const [template, setTemplate] = useState<ContractTemplate | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTemplate = async () => {
      try {
        const data = await contractTemplatesService.getById(id);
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
          { name: 'Contratos', href: paths.dashboard.contracts.root },
          { name: 'Modelos', href: paths.dashboard.contracts.templates.root },
          { name: template.name },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <TemplateNewEditForm currentTemplate={template} />
    </Container>
  );
}
