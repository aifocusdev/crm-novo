'use client';

import type { Proposal, ProposalStatus, ProposalFilters } from 'src/types/proposals';

import { useState, useEffect, useCallback } from 'react';

import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import TableBody from '@mui/material/TableBody';
import TableContainer from '@mui/material/TableContainer';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { proposalsService } from 'src/services/proposals';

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

import { ProposalTableRow } from '../proposal-table-row';
import { ProposalTableToolbar } from '../proposal-table-toolbar';

// ----------------------------------------------------------------------

const TABLE_HEAD = [
  { id: 'title', label: 'Proposta' },
  { id: 'status', label: 'Status' },
  { id: 'total', label: 'Valor Total' },
  { id: 'valid_until', label: 'Validade' },
  { id: 'actions', label: 'Acoes', width: 140 },
];

const defaultFilters: ProposalFilters = {
  search: '',
  status: undefined,
};

// ----------------------------------------------------------------------

export function ProposalListView() {
  const table = useTable();
  const router = useRouter();

  const [tableData, setTableData] = useState<Proposal[]>([]);
  const [filters, setFilters] = useState(defaultFilters);
  const [loading, setLoading] = useState(true);

  // Buscar propostas
  const fetchProposals = useCallback(async () => {
    try {
      setLoading(true);
      const data = await proposalsService.list(filters);
      setTableData(data as unknown as Proposal[]);
    } catch (error) {
      console.error('Error fetching proposals:', error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchProposals();
  }, [fetchProposals]);

  // Handlers
  const handleFilters = useCallback((name: string, value: ProposalStatus | string | undefined) => {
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
        await proposalsService.delete(id);
        const newTableData = tableData.filter((row) => row.id !== id);
        setTableData(newTableData);
        table.onUpdatePageDeleteRow(newTableData.length);
      } catch (error) {
        console.error('Error deleting proposal:', error);
      }
    },
    [table, tableData]
  );

  const handleEditRow = useCallback(
    (id: string) => {
      router.push(paths.dashboard.proposals.edit(id));
    },
    [router]
  );

  const handleViewRow = useCallback(
    (id: string) => {
      router.push(paths.dashboard.proposals.details(id));
    },
    [router]
  );

  const handleSendRow = useCallback(
    async (id: string) => {
      try {
        await proposalsService.send(id);
        fetchProposals();
      } catch (error) {
        console.error('Error sending proposal:', error);
      }
    },
    [fetchProposals]
  );

  const handleAcceptRow = useCallback(
    async (id: string) => {
      try {
        await proposalsService.accept(id);
        fetchProposals();
      } catch (error) {
        console.error('Error accepting proposal:', error);
      }
    },
    [fetchProposals]
  );

  const dataFiltered = tableData;
  const dataInPage = rowInPage(dataFiltered, table.page, table.rowsPerPage);
  const canReset = !!filters.search || !!filters.status;
  const notFound = (!dataFiltered.length && canReset) || !dataFiltered.length;

  return (
    <Container maxWidth="xl">
      <CustomBreadcrumbs
        heading="Propostas"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Propostas' },
        ]}
        action={
          <Button
            variant="contained"
            startIcon={<Iconify icon="mingcute:add-line" />}
            onClick={() => router.push(paths.dashboard.proposals.new)}
          >
            Nova Proposta
          </Button>
        }
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <Card>
        <ProposalTableToolbar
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
                      <ProposalTableRow
                        key={row.id}
                        row={row}
                        selected={table.selected.includes(row.id)}
                        onSelectRow={() => table.onSelectRow(row.id)}
                        onDeleteRow={() => handleDeleteRow(row.id)}
                        onEditRow={() => handleEditRow(row.id)}
                        onViewRow={() => handleViewRow(row.id)}
                        onSend={() => handleSendRow(row.id)}
                        onAccept={() => handleAcceptRow(row.id)}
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
