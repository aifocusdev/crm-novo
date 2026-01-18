'use client';

import type { Company } from 'src/types/crm';

import { useState, useEffect } from 'react';

import Container from '@mui/material/Container';

import { paths } from 'src/routes/paths';

import { companiesApi } from 'src/services/crm';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { CompanyNewEditForm } from '../company-new-edit-form';

// ----------------------------------------------------------------------

type CompanyEditViewProps = {
  id: string;
};

export function CompanyEditView({ id }: CompanyEditViewProps) {
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCompany = async () => {
      try {
        const data = await companiesApi.getById(id);
        setCompany(data);
      } catch (error) {
        console.error('Error fetching company:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCompany();
  }, [id]);

  if (loading) {
    return <Container maxWidth="lg">Carregando...</Container>;
  }

  if (!company) {
    return <Container maxWidth="lg">Empresa não encontrada</Container>;
  }

  return (
    <Container maxWidth="lg">
      <CustomBreadcrumbs
        heading="Editar Empresa"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'CRM', href: paths.dashboard.crm.root },
          { name: 'Empresas', href: paths.dashboard.crm.companies.root },
          { name: company.name },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <CompanyNewEditForm currentCompany={company} />
    </Container>
  );
}
