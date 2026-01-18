'use client';

import type { FinancialCategory } from 'src/types/financial';

import { useState, useEffect } from 'react';

import Container from '@mui/material/Container';

import { paths } from 'src/routes/paths';

import { financialCategoriesApi } from 'src/services/financial';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { CategoryNewEditForm } from '../category-new-edit-form';

// ----------------------------------------------------------------------

type Props = {
  id: string;
};

export function CategoryEditView({ id }: Props) {
  const [category, setCategory] = useState<FinancialCategory | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategory = async () => {
      try {
        const data = await financialCategoriesApi.getById(id);
        setCategory(data);
      } catch (error) {
        console.error('Error fetching category:', error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchCategory();
    }
  }, [id]);

  if (loading) {
    return <div>Carregando...</div>;
  }

  return (
    <Container maxWidth="xl">
      <CustomBreadcrumbs
        heading="Editar Categoria"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Financeiro', href: paths.dashboard.financial.root },
          { name: 'Categorias', href: paths.dashboard.financial.categories.root },
          { name: 'Editar' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      {category && <CategoryNewEditForm currentCategory={category} />}
    </Container>
  );
}
