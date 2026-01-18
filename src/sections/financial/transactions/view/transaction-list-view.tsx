'use client';

import type {
  FinancialAccount,
  FinancialCategory,
  TransactionFilters,
  TransactionWithDetails,
} from 'src/types/financial';

import { useBoolean } from 'minimal-shared/hooks';
import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Table from '@mui/material/Table';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import TableBody from '@mui/material/TableBody';
import Typography from '@mui/material/Typography';
import TableContainer from '@mui/material/TableContainer';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import {
  financialAccountsApi,
  financialCategoriesApi,
  financialTransactionsApi,
} from 'src/services/financial';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import {
  useTable,
  emptyRows,
  rowInPage,
  TableNoData,
  TableEmptyRows,
  TableHeadCustom,
  TablePaginationCustom,
} from 'src/components/table';

import { TransactionTableRow } from '../transaction-table-row';
import { TransactionTableToolbar } from '../transaction-table-toolbar';
import { TransactionTableFiltersResult } from '../transaction-table-filters-result';

// ----------------------------------------------------------------------

const TABLE_HEAD = [
  { id: 'description', label: 'Descrição' },
  { id: 'category', label: 'Categoria' },
  { id: 'account', label: 'Conta' },
  { id: 'amount', label: 'Valor' },
  { id: 'status', label: 'Status' },
  { id: 'actions', label: 'Ações', width: 88 },
];

const defaultFilters: TransactionFilters = {
  search: '',
  type: undefined,
  status: undefined,
  category_id: undefined,
  account_id: undefined,
  start_date: undefined,
  end_date: undefined,
};

// ----------------------------------------------------------------------

export function TransactionListView() {
  const table = useTable();
  const router = useRouter();
  const confirm = useBoolean();

  const [tableData, setTableData] = useState<TransactionWithDetails[]>([]);
  const [filters, setFilters] = useState(defaultFilters);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<FinancialCategory[]>([]);
  const [accounts, setAccounts] = useState<FinancialAccount[]>([]);
  const [stats, setStats] = useState({
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
  });

  // Buscar transações
  const fetchTransactions = useCallback(async () => {
    try {
      setLoading(true);
      const [data, statsData] = await Promise.all([
        financialTransactionsApi.list(filters),
        financialTransactionsApi.getStats({
          start_date: filters.start_date,
          end_date: filters.end_date,
        }),
      ]);
      setTableData(data);
      setStats(statsData);
    } catch (error) {
      console.error('Error fetching transactions:', error);
      toast.error('Erro ao carregar transações');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  // Buscar categorias e contas
  useEffect(() => {
    const fetchFiltersData = async () => {
      try {
        const [categoriesData, accountsData] = await Promise.all([
          financialCategoriesApi.list({ is_active: true }),
          financialAccountsApi.list({ is_active: true }),
        ]);
        setCategories(categoriesData);
        setAccounts(accountsData);
      } catch (error) {
        console.error('Error fetching filters data:', error);
      }
    };
    fetchFiltersData();
  }, []);

  // Handlers
  const handleFilters = useCallback((name: string, value: any) => {
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  }, []);

  const handleResetFilters = useCallback(() => {
    setFilters(defaultFilters);
  }, []);

  const handleDeleteRow = useCallback(
    async (id: string) => {
      try {
        await financialTransactionsApi.delete(id);
        const newTableData = tableData.filter((row) => row.id !== id);
        setTableData(newTableData);
        table.onUpdatePageDeleteRow(newTableData.length);
        toast.success('Transação deletada com sucesso!');
        fetchTransactions();
      } catch (error) {
        console.error('Error deleting transaction:', error);
        toast.error('Erro ao deletar transação');
      }
    },
    [table, tableData, fetchTransactions]
  );

  const handleEditRow = useCallback(
    (id: string) => {
      router.push(paths.dashboard.financial.transactions.edit(id));
    },
    [router]
  );

  const handleMarkAsPaid = useCallback(
    async (id: string) => {
      try {
        await financialTransactionsApi.markAsPaid(id);
        toast.success('Transação marcada como paga!');
        fetchTransactions();
      } catch (error) {
        console.error('Error marking as paid:', error);
        toast.error('Erro ao marcar como paga');
      }
    },
    [fetchTransactions]
  );

  const dataFiltered = tableData;
  const dataInPage = rowInPage(dataFiltered, table.page, table.rowsPerPage);
  const canReset =
    !!filters.search ||
    !!filters.type ||
    !!filters.status ||
    !!filters.category_id ||
    !!filters.account_id ||
    !!filters.start_date ||
    !!filters.end_date;
  const notFound = (!dataFiltered.length && canReset) || !dataFiltered.length;

  const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);

  return (
    <Container maxWidth="xl">
      <CustomBreadcrumbs
        heading="Transações Financeiras"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Financeiro', href: paths.dashboard.financial.root },
          { name: 'Transações' },
        ]}
        action={
          <Button
            variant="contained"
            startIcon={<Iconify icon="mingcute:add-line" />}
            onClick={() => router.push(paths.dashboard.financial.transactions.new)}
          >
            Nova Transação
          </Button>
        }
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card sx={{ p: 3 }}>
            <Stack spacing={1}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Iconify icon="eva:arrow-upward-fill" color="success.main" width={24} />
                <Typography variant="subtitle2" color="text.secondary">
                  Total Receitas
                </Typography>
              </Box>
              <Typography variant="h4" color="success.main">
                {formatCurrency(stats.totalIncome)}
              </Typography>
            </Stack>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 4 }}>
          <Card sx={{ p: 3 }}>
            <Stack spacing={1}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Iconify icon="eva:arrow-downward-fill" color="error.main" width={24} />
                <Typography variant="subtitle2" color="text.secondary">
                  Total Despesas
                </Typography>
              </Box>
              <Typography variant="h4" color="error.main">
                {formatCurrency(stats.totalExpense)}
              </Typography>
            </Stack>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 4 }}>
          <Card sx={{ p: 3 }}>
            <Stack spacing={1}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Iconify icon="eva:trending-up-fill" color="primary.main" width={24} />
                <Typography variant="subtitle2" color="text.secondary">
                  Saldo
                </Typography>
              </Box>
              <Typography variant="h4" color={stats.balance >= 0 ? 'success.main' : 'error.main'}>
                {formatCurrency(stats.balance)}
              </Typography>
            </Stack>
          </Card>
        </Grid>
      </Grid>

      <Card>
        <TransactionTableToolbar
          filters={filters}
          onFilters={handleFilters}
          categories={categories}
          accounts={accounts}
        />

        {canReset && (
          <TransactionTableFiltersResult
            filters={filters}
            onFilters={handleFilters}
            onResetFilters={handleResetFilters}
            results={dataFiltered.length}
          />
        )}

        <TableContainer sx={{ position: 'relative', overflow: 'unset' }}>
          <Scrollbar>
            <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 960 }}>
              <TableHeadCustom
                order={table.order}
                orderBy={table.orderBy}
                headCells={TABLE_HEAD}
                rowCount={dataFiltered.length}
                numSelected={table.selected.length}
                onSort={table.onSort}
              />

              <TableBody>
                {loading ? (
                  <TableNoData notFound={false} />
                ) : (
                  <>
                    {dataInPage.map((row) => (
                      <TransactionTableRow
                        key={row.id}
                        row={row}
                        selected={table.selected.includes(row.id)}
                        onSelectRow={() => table.onSelectRow(row.id)}
                        onDeleteRow={() => handleDeleteRow(row.id)}
                        onEditRow={() => handleEditRow(row.id)}
                        onMarkAsPaid={() => handleMarkAsPaid(row.id)}
                      />
                    ))}

                    <TableEmptyRows
                      height={table.dense ? 56 : 76}
                      emptyRows={emptyRows(table.page, table.rowsPerPage, dataFiltered.length)}
                    />

                    <TableNoData notFound={notFound} />
                  </>
                )}
              </TableBody>
            </Table>
          </Scrollbar>
        </TableContainer>

        <TablePaginationCustom
          page={table.page}
          dense={table.dense}
          count={dataFiltered.length}
          rowsPerPage={table.rowsPerPage}
          onPageChange={table.onChangePage}
          onChangeDense={table.onChangeDense}
          onRowsPerPageChange={table.onChangeRowsPerPage}
        />
      </Card>
    </Container>
  );
}
