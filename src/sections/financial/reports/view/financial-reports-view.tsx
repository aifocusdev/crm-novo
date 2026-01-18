'use client';

import type { MonthlyData, CategoryStats, FinancialStats } from 'src/types/financial';

import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Container from '@mui/material/Container';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';

import { financialAccountsApi, financialTransactionsApi } from 'src/services/financial';

import { Iconify } from 'src/components/iconify';
import { Chart, useChart } from 'src/components/chart';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

// ----------------------------------------------------------------------

export function FinancialReportsView() {
  const [stats, setStats] = useState<FinancialStats>({
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
    accountsBalance: 0,
    pendingIncome: 0,
    pendingExpense: 0,
  });
  const [monthlyData, setMonthlyData] = useState<MonthlyData[]>([]);
  const [expensesByCategory, setExpensesByCategory] = useState<CategoryStats[]>([]);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [statsData, monthlyChartData, expensesData, accountsBalance] = await Promise.all([
        financialTransactionsApi.getStats(),
        financialTransactionsApi.getMonthlyData(selectedYear),
        financialTransactionsApi.getStatsByCategory('expense'),
        financialAccountsApi.getTotalBalance(),
      ]);

      setStats({ ...statsData, accountsBalance });
      setMonthlyData(monthlyChartData);
      setExpensesByCategory(expensesData);
    } catch (error) {
      console.error('Error fetching reports data:', error);
    } finally {
      setLoading(false);
    }
  }, [selectedYear]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);

  // Line Chart - Income vs Expenses
  const lineChartOptions = useChart({
    xaxis: {
      categories: monthlyData.map((d) => d.month),
    },
    yaxis: {
      labels: {
        formatter: (value: number) => formatCurrency(value),
      },
    },
    tooltip: {
      y: {
        formatter: (value: number) => formatCurrency(value),
      },
    },
    stroke: {
      curve: 'smooth',
    },
  });

  const lineChartSeries = [
    {
      name: 'Receitas',
      data: monthlyData.map((d) => d.income),
    },
    {
      name: 'Despesas',
      data: monthlyData.map((d) => d.expense),
    },
  ];

  // Pie Chart - Expenses by Category
  const pieChartOptions = useChart({
    labels: expensesByCategory.map((c) => c.category_name),
    colors: expensesByCategory.map((c) => c.color || '#999'),
    legend: {
      position: 'bottom',
    },
    tooltip: {
      y: {
        formatter: (value: number) => formatCurrency(value),
      },
    },
    plotOptions: {
      pie: {
        donut: {
          labels: {
            show: true,
            total: {
              show: true,
              label: 'Total',
              formatter: () => formatCurrency(expensesByCategory.reduce((sum, c) => sum + c.total, 0)),
            },
          },
        },
      },
    },
  });

  const pieChartSeries = expensesByCategory.map((c) => c.total);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

  return (
    <Container maxWidth="xl">
      <CustomBreadcrumbs
        heading="Relatórios Financeiros"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Financeiro', href: paths.dashboard.financial.root },
          { name: 'Relatórios' },
        ]}
        action={
          <Stack direction="row" spacing={2}>
            <TextField
              select
              size="small"
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              sx={{ minWidth: 120 }}
            >
              {years.map((year) => (
                <MenuItem key={year} value={year}>
                  {year}
                </MenuItem>
              ))}
            </TextField>
            <Button
              variant="outlined"
              startIcon={<Iconify icon={'eva:download-fill' as any} />}
            >
              Exportar
            </Button>
          </Stack>
        }
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      {loading ? (
        <Box sx={{ textAlign: 'center', py: 5 }}>
          <Typography>Carregando relatórios...</Typography>
        </Box>
      ) : (
        <>
          {/* Summary Cards */}
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card sx={{ p: 3 }}>
                <Stack spacing={1}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Iconify icon={'eva:arrow-upward-fill' as any} color="success.main" width={24} />
                    <Typography variant="subtitle2" color="text.secondary">
                      Total Receitas
                    </Typography>
                  </Box>
                  <Typography variant="h4" color="success.main">
                    {formatCurrency(stats.totalIncome)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Pendente: {formatCurrency(stats.pendingIncome)}
                  </Typography>
                </Stack>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card sx={{ p: 3 }}>
                <Stack spacing={1}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Iconify icon={'eva:arrow-downward-fill' as any} color="error.main" width={24} />
                    <Typography variant="subtitle2" color="text.secondary">
                      Total Despesas
                    </Typography>
                  </Box>
                  <Typography variant="h4" color="error.main">
                    {formatCurrency(stats.totalExpense)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Pendente: {formatCurrency(stats.pendingExpense)}
                  </Typography>
                </Stack>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card sx={{ p: 3 }}>
                <Stack spacing={1}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Iconify icon={'eva:trending-up-fill' as any} color="primary.main" width={24} />
                    <Typography variant="subtitle2" color="text.secondary">
                      Lucro Líquido
                    </Typography>
                  </Box>
                  <Typography variant="h4" color={stats.balance >= 0 ? 'success.main' : 'error.main'}>
                    {formatCurrency(stats.balance)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {stats.balance >= 0 ? 'Positivo' : 'Negativo'}
                  </Typography>
                </Stack>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card sx={{ p: 3 }}>
                <Stack spacing={1}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Iconify icon={'mdi:bank' as any} color="info.main" width={24} />
                    <Typography variant="subtitle2" color="text.secondary">
                      Saldo em Contas
                    </Typography>
                  </Box>
                  <Typography variant="h4" color="info.main">
                    {formatCurrency(stats.accountsBalance)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Saldo disponível
                  </Typography>
                </Stack>
              </Card>
            </Grid>
          </Grid>

          {/* Charts */}
          <Grid container spacing={3}>
            {/* Income vs Expenses Chart */}
            <Grid size={{ xs: 12, md: 8 }}>
              <Card>
                <Box sx={{ p: 3, pb: 1 }}>
                  <Typography variant="h6">Receitas vs Despesas ({selectedYear})</Typography>
                </Box>
                <Chart
                  type="line"
                  series={lineChartSeries}
                  options={lineChartOptions}
                  sx={{ py: 2.5, pl: 1, pr: 2.5, height: 400 }}
                />
              </Card>
            </Grid>

            {/* Expenses by Category Chart */}
            <Grid size={{ xs: 12, md: 4 }}>
              <Card>
                <Box sx={{ p: 3, pb: 1 }}>
                  <Typography variant="h6">Despesas por Categoria</Typography>
                </Box>
                {expensesByCategory.length > 0 ? (
                  <Chart
                    type="donut"
                    series={pieChartSeries}
                    options={pieChartOptions}
                    sx={{ py: 2.5, height: 400 }}
                  />
                ) : (
                  <Box sx={{ p: 5, textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary">
                      Nenhuma despesa registrada
                    </Typography>
                  </Box>
                )}
              </Card>
            </Grid>

            {/* Top Categories */}
            <Grid size={{ xs: 12 }}>
              <Card>
                <Box sx={{ p: 3, pb: 1 }}>
                  <Typography variant="h6">Top Categorias de Despesas</Typography>
                </Box>
                <Box sx={{ p: 3 }}>
                  {expensesByCategory.length > 0 ? (
                    <Stack spacing={2}>
                      {expensesByCategory.slice(0, 5).map((category) => (
                        <Box
                          key={category.category_id}
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                          }}
                        >
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Box
                              sx={{
                                width: 12,
                                height: 12,
                                borderRadius: '50%',
                                bgcolor: category.color || 'grey.500',
                              }}
                            />
                            <Typography variant="body2">{category.category_name}</Typography>
                          </Box>
                          <Box sx={{ textAlign: 'right' }}>
                            <Typography variant="subtitle2">
                              {formatCurrency(category.total)}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {category.count} {category.count === 1 ? 'transação' : 'transações'}
                            </Typography>
                          </Box>
                        </Box>
                      ))}
                    </Stack>
                  ) : (
                    <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>
                      Nenhuma despesa registrada
                    </Typography>
                  )}
                </Box>
              </Card>
            </Grid>
          </Grid>
        </>
      )}
    </Container>
  );
}
