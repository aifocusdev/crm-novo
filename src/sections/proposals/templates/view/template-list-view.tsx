'use client';

import type { ProposalTemplate } from 'src/types/proposals';

import { useBoolean } from 'minimal-shared/hooks';
import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Container from '@mui/material/Container';
import TableBody from '@mui/material/TableBody';
import TextField from '@mui/material/TextField';
import TableContainer from '@mui/material/TableContainer';
import InputAdornment from '@mui/material/InputAdornment';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { proposalTemplatesService } from 'src/services/proposals';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { ConfirmDialog } from 'src/components/custom-dialog';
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

import { PROPOSAL_TEMPLATE_CATEGORIES } from 'src/types/proposals';

import { ProposalTemplateTableRow } from '../template-table-row';

// ----------------------------------------------------------------------

const TABLE_HEAD = [
  { id: 'name', label: 'Nome do Modelo' },
  { id: 'category', label: 'Categoria' },
  { id: 'is_default', label: 'Padrao' },
  { id: 'is_active', label: 'Status' },
  { id: 'updated_at', label: 'Atualizado' },
  { id: 'actions', label: 'Acoes', width: 120 },
];

// ----------------------------------------------------------------------

export function ProposalTemplateListView() {
  const table = useTable();
  const router = useRouter();
  const confirm = useBoolean();

  const [tableData, setTableData] = useState<ProposalTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    search: '',
    category: '',
  });

  // Buscar templates
  const fetchTemplates = useCallback(async () => {
    try {
      setLoading(true);
      const data = await proposalTemplatesService.list({
        search: filters.search || undefined,
        category: filters.category || undefined,
      });
      setTableData(data);
    } catch (error) {
      console.error('Error fetching templates:', error);
      toast.error('Erro ao carregar modelos');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  // Handlers
  const handleFilters = useCallback((name: string, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  }, []);

  const handleDeleteRow = useCallback(async () => {
    if (!selectedId) return;

    try {
      await proposalTemplatesService.delete(selectedId);
      toast.success('Modelo excluido com sucesso!');
      fetchTemplates();
    } catch (error) {
      console.error('Error deleting template:', error);
      toast.error('Erro ao excluir modelo');
    } finally {
      confirm.onFalse();
      setSelectedId(null);
    }
  }, [selectedId, fetchTemplates, confirm]);

  const handleEditRow = useCallback(
    (id: string) => {
      router.push(paths.dashboard.proposals.templates.edit(id));
    },
    [router]
  );

  const handleDuplicate = useCallback(
    async (id: string) => {
      try {
        await proposalTemplatesService.duplicate(id);
        toast.success('Modelo duplicado com sucesso!');
        fetchTemplates();
      } catch (error) {
        console.error('Error duplicating template:', error);
        toast.error('Erro ao duplicar modelo');
      }
    },
    [fetchTemplates]
  );

  const handleToggleActive = useCallback(
    async (id: string) => {
      try {
        await proposalTemplatesService.toggleActive(id);
        toast.success('Status atualizado!');
        fetchTemplates();
      } catch (error) {
        console.error('Error toggling template:', error);
        toast.error('Erro ao atualizar status');
      }
    },
    [fetchTemplates]
  );

  const handleSetDefault = useCallback(
    async (id: string) => {
      try {
        await proposalTemplatesService.setAsDefault(id);
        toast.success('Modelo definido como padrao!');
        fetchTemplates();
      } catch (error) {
        console.error('Error setting default:', error);
        toast.error('Erro ao definir como padrao');
      }
    },
    [fetchTemplates]
  );

  const handleConfirmDelete = useCallback(
    (id: string) => {
      setSelectedId(id);
      confirm.onTrue();
    },
    [confirm]
  );

  const dataFiltered = tableData;
  const dataInPage = rowInPage(dataFiltered, table.page, table.rowsPerPage);
  const notFound = !dataFiltered.length;

  return (
    <>
      <Container maxWidth="xl">
        <CustomBreadcrumbs
          heading="Modelos de Propostas"
          links={[
            { name: 'Dashboard', href: paths.dashboard.root },
            { name: 'Propostas', href: paths.dashboard.proposals.root },
            { name: 'Modelos' },
          ]}
          action={
            <Button
              variant="contained"
              startIcon={<Iconify icon="mingcute:add-line" />}
              onClick={() => router.push(paths.dashboard.proposals.templates.new)}
            >
              Novo Modelo
            </Button>
          }
          sx={{ mb: { xs: 3, md: 5 } }}
        />

        <Card>
          {/* Toolbar */}
          <Box sx={{ p: 2.5, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <TextField
              size="small"
              placeholder="Buscar modelo..."
              value={filters.search}
              onChange={(e) => handleFilters('search', e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Iconify icon="eva:search-fill" sx={{ color: 'text.disabled' }} />
                    </InputAdornment>
                  ),
                },
              }}
              sx={{ width: { xs: 1, md: 260 } }}
            />

            <TextField
              select
              size="small"
              label="Categoria"
              value={filters.category}
              onChange={(e) => handleFilters('category', e.target.value)}
              sx={{ width: { xs: 1, md: 200 } }}
            >
              <MenuItem value="">Todas</MenuItem>
              {PROPOSAL_TEMPLATE_CATEGORIES.map((cat) => (
                <MenuItem key={cat.value} value={cat.value}>
                  {cat.label}
                </MenuItem>
              ))}
            </TextField>
          </Box>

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
                  {dataInPage.map((row) => (
                    <ProposalTemplateTableRow
                      key={row.id}
                      row={row}
                      onEditRow={() => handleEditRow(row.id)}
                      onDeleteRow={() => handleConfirmDelete(row.id)}
                      onDuplicate={() => handleDuplicate(row.id)}
                      onToggleActive={() => handleToggleActive(row.id)}
                      onSetDefault={() => handleSetDefault(row.id)}
                    />
                  ))}

                  <TableEmptyRows
                    height={table.dense ? 56 : 76}
                    emptyRows={emptyRows(table.page, table.rowsPerPage, dataFiltered.length)}
                  />

                  <TableNoData notFound={notFound} />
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

      <ConfirmDialog
        open={confirm.value}
        onClose={confirm.onFalse}
        title="Excluir Modelo"
        content="Tem certeza que deseja excluir este modelo? Esta acao nao pode ser desfeita."
        action={
          <Button variant="contained" color="error" onClick={handleDeleteRow}>
            Excluir
          </Button>
        }
      />
    </>
  );
}
