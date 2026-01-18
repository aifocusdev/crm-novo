'use client';

import type { FinancialCategory } from 'src/types/financial';

import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { financialCategoriesApi } from 'src/services/financial';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { CategoryCard } from '../category-card';

// ----------------------------------------------------------------------

export function CategoriesListView() {
  const router = useRouter();
  const [incomeCategories, setIncomeCategories] = useState<FinancialCategory[]>([]);
  const [expenseCategories, setExpenseCategories] = useState<FinancialCategory[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      const [income, expense] = await Promise.all([
        financialCategoriesApi.getByType('income'),
        financialCategoriesApi.getByType('expense'),
      ]);
      setIncomeCategories(income);
      setExpenseCategories(expense);
    } catch (error) {
      console.error('Error fetching categories:', error);
      toast.error('Erro ao carregar categorias');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleEditCategory = useCallback(
    (id: string) => {
      router.push(paths.dashboard.financial.categories.edit(id));
    },
    [router]
  );

  const handleDeleteCategory = useCallback(
    async (id: string) => {
      try {
        await financialCategoriesApi.delete(id);
        toast.success('Categoria deletada com sucesso!');
        fetchCategories();
      } catch (error) {
        console.error('Error deleting category:', error);
        toast.error('Erro ao deletar categoria');
      }
    },
    [fetchCategories]
  );

  return (
    <Container maxWidth="xl">
      <CustomBreadcrumbs
        heading="Categorias Financeiras"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Financeiro', href: paths.dashboard.financial.root },
          { name: 'Categorias' },
        ]}
        action={
          <Button
            variant="contained"
            startIcon={<Iconify icon="mingcute:add-line" />}
            onClick={() => router.push(paths.dashboard.financial.categories.new)}
          >
            Nova Categoria
          </Button>
        }
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      {loading ? (
        <Box sx={{ textAlign: 'center', py: 5 }}>
          <Typography>Carregando categorias...</Typography>
        </Box>
      ) : (
        <>
          {/* Income Categories Section */}
          <Box sx={{ mb: 5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 1,
                  bgcolor: 'success.lighter',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Iconify icon="eva:arrow-upward-fill" sx={{ color: 'success.main' }} width={24} />
              </Box>
              <Box>
                <Typography variant="h5">Categorias de Receita</Typography>
                <Typography variant="body2" color="text.secondary">
                  {incomeCategories.length}{' '}
                  {incomeCategories.length === 1 ? 'categoria' : 'categorias'}
                </Typography>
              </Box>
            </Box>

            {incomeCategories.length === 0 ? (
              <Card sx={{ p: 3, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  Nenhuma categoria de receita encontrada
                </Typography>
              </Card>
            ) : (
              <Grid container spacing={3}>
                {incomeCategories.map((category) => (
                  <Grid key={category.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                    <CategoryCard
                      category={category}
                      onEdit={() => handleEditCategory(category.id)}
                      onDelete={() => handleDeleteCategory(category.id)}
                    />
                  </Grid>
                ))}
              </Grid>
            )}
          </Box>

          <Divider sx={{ my: 5 }} />

          {/* Expense Categories Section */}
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 1,
                  bgcolor: 'error.lighter',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Iconify icon="eva:arrow-downward-fill" sx={{ color: 'error.main' }} width={24} />
              </Box>
              <Box>
                <Typography variant="h5">Categorias de Despesa</Typography>
                <Typography variant="body2" color="text.secondary">
                  {expenseCategories.length}{' '}
                  {expenseCategories.length === 1 ? 'categoria' : 'categorias'}
                </Typography>
              </Box>
            </Box>

            {expenseCategories.length === 0 ? (
              <Card sx={{ p: 3, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  Nenhuma categoria de despesa encontrada
                </Typography>
              </Card>
            ) : (
              <Grid container spacing={3}>
                {expenseCategories.map((category) => (
                  <Grid key={category.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                    <CategoryCard
                      category={category}
                      onEdit={() => handleEditCategory(category.id)}
                      onDelete={() => handleDeleteCategory(category.id)}
                    />
                  </Grid>
                ))}
              </Grid>
            )}
          </Box>
        </>
      )}
    </Container>
  );
}
