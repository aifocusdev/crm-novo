'use client';

import type { ContractStatus, ContractFilters } from 'src/types/contracts';

import { useState, useEffect, useCallback } from 'react';

import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import TableBody from '@mui/material/TableBody';
import TableContainer from '@mui/material/TableContainer';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { contractsService } from 'src/services/contracts';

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

import { ContractTableRow } from '../contract-table-row';
import { ContractTableToolbar } from '../contract-table-toolbar';

// ----------------------------------------------------------------------

const TABLE_HEAD = [
  { id: 'title', label: 'Contrato' },
  { id: 'status', label: 'Status' },
  { id: 'value', label: 'Valor' },
  { id: 'start_date', label: 'Inicio' },
  { id: 'end_date', label: 'Termino' },
  { id: 'actions', label: 'Acoes', width: 120 },
];

const defaultFilters: ContractFilters = {
  search: '',
  status: undefined,
};

// ----------------------------------------------------------------------

export function ContractListView() {
  const table = useTable();
  const router = useRouter();

  const [tableData, setTableData] = useState<any[]>([]);
  const [filters, setFilters] = useState(defaultFilters);
  const [loading, setLoading] = useState(true);

  // Buscar contratos
  const fetchContracts = useCallback(async () => {
    try {
      setLoading(true);
      const data = await contractsService.list(filters);
      setTableData(data);
    } catch (error) {
      console.error('Error fetching contracts:', error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchContracts();
  }, [fetchContracts]);

  // Handlers
  const handleFilters = useCallback((name: string, value: ContractStatus | string | undefined) => {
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
        await contractsService.delete(id);
        const newTableData = tableData.filter((row) => row.id !== id);
        setTableData(newTableData);
        table.onUpdatePageDeleteRow(newTableData.length);
      } catch (error) {
        console.error('Error deleting contract:', error);
      }
    },
    [table, tableData]
  );

  const handleEditRow = useCallback(
    (id: string) => {
      router.push(paths.dashboard.contracts.edit(id));
    },
    [router]
  );

  const handleViewRow = useCallback(
    (id: string) => {
      router.push(paths.dashboard.contracts.details(id));
    },
    [router]
  );

  const handleActivateRow = useCallback(
    async (id: string) => {
      try {
        await contractsService.activate(id);
        fetchContracts();
      } catch (error) {
        console.error('Error activating contract:', error);
      }
    },
    [fetchContracts]
  );

  const dataFiltered = tableData;
  const dataInPage = rowInPage(dataFiltered, table.page, table.rowsPerPage);
  const canReset = !!filters.search || !!filters.status;
  const notFound = (!dataFiltered.length && canReset) || !dataFiltered.length;

  return (
    <Container maxWidth="xl">
      <CustomBreadcrumbs
        heading="Contratos"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Contratos' },
        ]}
        action={
          <Button
            variant="contained"
            startIcon={<Iconify icon={'mingcute:add-line' as any} />}
            onClick={() => router.push(paths.dashboard.contracts.new)}
          >
            Novo Contrato
          </Button>
        }
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <Card>
        <ContractTableToolbar
          filters={filters}
          onFilters={handleFilters}
          onResetFilters={handleResetFilters}
        />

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
                      <ContractTableRow
                        key={row.id}
                        row={row}
                        selected={table.selected.includes(row.id)}
                        onSelectRow={() => table.onSelectRow(row.id)}
                        onDeleteRow={() => handleDeleteRow(row.id)}
                        onEditRow={() => handleEditRow(row.id)}
                        onViewRow={() => handleViewRow(row.id)}
                        onActivate={() => handleActivateRow(row.id)}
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
