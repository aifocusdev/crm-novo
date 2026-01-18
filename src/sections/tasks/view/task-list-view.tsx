'use client';

import type { Task, TaskStatus, TaskFilters, TaskPriority } from 'src/types/tasks';

import { useState, useEffect, useCallback } from 'react';

import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import TableBody from '@mui/material/TableBody';
import TableContainer from '@mui/material/TableContainer';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { tasksService } from 'src/services/tasks';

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

import { TaskTableRow } from '../task-table-row';
import { TaskTableToolbar } from '../task-table-toolbar';

// ----------------------------------------------------------------------

const TABLE_HEAD = [
  { id: 'title', label: 'Tarefa' },
  { id: 'status', label: 'Status' },
  { id: 'priority', label: 'Prioridade' },
  { id: 'due_date', label: 'Vencimento' },
  { id: 'tags', label: 'Tags' },
  { id: 'actions', label: 'Ações', width: 120 },
];

interface ToolbarFilters {
  search: string;
  status: TaskStatus | '';
  priority: TaskPriority | '';
}

const defaultFilters: ToolbarFilters = {
  search: '',
  status: '',
  priority: '',
};

// ----------------------------------------------------------------------

export function TaskListView() {
  const table = useTable();
  const router = useRouter();

  const [tableData, setTableData] = useState<Task[]>([]);
  const [filters, setFilters] = useState<ToolbarFilters>(defaultFilters);
  const [loading, setLoading] = useState(true);

  // Buscar tarefas
  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      const serviceFilters: TaskFilters = {
        search: filters.search || undefined,
        status: filters.status || undefined,
        priority: filters.priority || undefined,
      };
      const data = await tasksService.list(serviceFilters);
      setTableData(data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Handlers
  const handleFilters = useCallback((name: string, value: TaskStatus | TaskPriority | string | undefined) => {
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
        await tasksService.delete(id);
        const newTableData = tableData.filter((row) => row.id !== id);
        setTableData(newTableData);
        table.onUpdatePageDeleteRow(newTableData.length);
      } catch (error) {
        console.error('Error deleting task:', error);
      }
    },
    [table, tableData]
  );

  const handleEditRow = useCallback(
    (id: string) => {
      router.push(paths.dashboard.tasks?.edit(id) || `/dashboard/tasks/${id}/edit`);
    },
    [router]
  );

  const handleViewRow = useCallback(
    (id: string) => {
      router.push(paths.dashboard.tasks?.details(id) || `/dashboard/tasks/${id}`);
    },
    [router]
  );

  const handleCompleteRow = useCallback(
    async (id: string) => {
      try {
        await tasksService.complete(id);
        fetchTasks();
      } catch (error) {
        console.error('Error completing task:', error);
      }
    },
    [fetchTasks]
  );

  const dataFiltered = tableData;
  const dataInPage = rowInPage(dataFiltered, table.page, table.rowsPerPage);
  const canReset = !!filters.search || !!filters.status || !!filters.priority;
  const notFound = (!dataFiltered.length && canReset) || !dataFiltered.length;

  return (
    <Container maxWidth="xl">
      <CustomBreadcrumbs
        heading="Tarefas"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Tarefas' },
        ]}
        action={
          <Button
            variant="contained"
            startIcon={<Iconify icon="mingcute:add-line" />}
            onClick={() => router.push(paths.dashboard.tasks?.new || '/dashboard/tasks/new')}
          >
            Nova Tarefa
          </Button>
        }
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <Card>
        <TaskTableToolbar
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
                {dataInPage.map((row) => (
                  <TaskTableRow
                    key={row.id}
                    row={row}
                    selected={table.selected.includes(row.id)}
                    editHref={paths.dashboard.tasks?.edit(row.id) || `/dashboard/tasks/${row.id}/edit`}
                    onSelectRow={() => table.onSelectRow(row.id)}
                    onDeleteRow={() => handleDeleteRow(row.id)}
                    onCompleteRow={() => handleCompleteRow(row.id)}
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
  );
}
