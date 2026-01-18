'use client';

import type { Company, CompanyFilters } from 'src/types/crm';

import { useBoolean } from 'minimal-shared/hooks';
import { useState, useEffect, useCallback } from 'react';

import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import TableBody from '@mui/material/TableBody';
import TableContainer from '@mui/material/TableContainer';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { companiesApi } from 'src/services/crm';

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

import { CompanyTableRow } from '../company-table-row';
import { CompanyTableToolbar } from '../company-table-toolbar';
import { CompanyTableFiltersResult } from '../company-table-filters-result';

// ----------------------------------------------------------------------

const TABLE_HEAD = [
  { id: 'name', label: 'Nome' },
  { id: 'document', label: 'CNPJ/CPF' },
  { id: 'email', label: 'Email' },
  { id: 'phone', label: 'Telefone' },
  { id: 'status', label: 'Status' },
  { id: 'industry', label: 'Setor' },
  { id: 'created_at', label: 'Criado em' },
  { id: 'actions', label: 'Ações', width: 88 },
];

const defaultFilters: CompanyFilters = {
  search: '',
  status: undefined,
};

// ----------------------------------------------------------------------

export function CompanyListView() {
  const table = useTable();
  const router = useRouter();
  const confirm = useBoolean();

  const [tableData, setTableData] = useState<Company[]>([]);
  const [filters, setFilters] = useState(defaultFilters);
  const [loading, setLoading] = useState(true);

  // Buscar empresas
  const fetchCompanies = useCallback(async () => {
    try {
      setLoading(true);
      const data = await companiesApi.list(filters);
      setTableData(data);
    } catch (error) {
      console.error('Error fetching companies:', error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchCompanies();
  }, [fetchCompanies]);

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
        await companiesApi.delete(id);
        const newTableData = tableData.filter((row) => row.id !== id);
        setTableData(newTableData);
        table.onUpdatePageDeleteRow(newTableData.length);
      } catch (error) {
        console.error('Error deleting company:', error);
      }
    },
    [table, tableData]
  );

  const handleEditRow = useCallback(
    (id: string) => {
      router.push(paths.dashboard.crm.companies.edit(id));
    },
    [router]
  );

  const handleViewRow = useCallback(
    (id: string) => {
      router.push(paths.dashboard.crm.companies.details(id));
    },
    [router]
  );

  const dataFiltered = tableData;
  const dataInPage = rowInPage(dataFiltered, table.page, table.rowsPerPage);
  const canReset = !!filters.search || !!filters.status;
  const notFound = (!dataFiltered.length && canReset) || !dataFiltered.length;

  return (
    <Container maxWidth="xl">
      <CustomBreadcrumbs
        heading="Empresas"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'CRM', href: paths.dashboard.crm.root },
          { name: 'Empresas' },
        ]}
        action={
          <Button
            variant="contained"
            startIcon={<Iconify icon="mingcute:add-line" />}
            onClick={() => router.push(paths.dashboard.crm.companies.new)}
          >
            Nova Empresa
          </Button>
        }
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <Card>
        <CompanyTableToolbar
          filters={filters}
          onFilters={handleFilters}
          onResetFilters={handleResetFilters}
        />

        {canReset && (
          <CompanyTableFiltersResult
            filters={filters}
            totalResults={dataFiltered.length}
            onResetFilters={handleResetFilters}
            sx={{ p: 2.5, pt: 0 }}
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
                      <CompanyTableRow
                        key={row.id}
                        row={row}
                        selected={table.selected.includes(row.id)}
                        onSelectRow={() => table.onSelectRow(row.id)}
                        onDeleteRow={() => handleDeleteRow(row.id)}
                        onEditRow={() => handleEditRow(row.id)}
                        onViewRow={() => handleViewRow(row.id)}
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
