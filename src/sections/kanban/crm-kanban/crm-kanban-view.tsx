'use client';

import type { KanbanCard, KanbanPipeline, KanbanColumnWithCards } from 'src/types/kanban-crm';

import { toast } from 'sonner';
import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Select from '@mui/material/Select';
import { alpha } from '@mui/material/styles';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import InputAdornment from '@mui/material/InputAdornment';
import CircularProgress from '@mui/material/CircularProgress';

import { DashboardContent } from 'src/layouts/dashboard';
import { cardsApi, columnsApi, pipelinesApi } from 'src/services/kanban';

import { Iconify } from 'src/components/iconify';
import { EmptyContent } from 'src/components/empty-content';

import { useAuthContext } from 'src/auth/hooks';

import { CrmKanbanColumn } from './crm-kanban-column';
import { CrmKanbanCardModal } from './crm-kanban-card-modal';
import { CrmKanbanStageModal } from './crm-kanban-stage-modal';
import { CrmKanbanPipelineModal } from './crm-kanban-pipeline-modal';

// ----------------------------------------------------------------------

export function CrmKanbanView() {
  const { user } = useAuthContext();
  const organizationId = user?.organization_id || '';

  const [pipelines, setPipelines] = useState<KanbanPipeline[]>([]);
  const [selectedPipeline, setSelectedPipeline] = useState<string>('');
  const [columns, setColumns] = useState<KanbanColumnWithCards[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCard, setSelectedCard] = useState<KanbanCard | null>(null);

  // Modal states
  const [pipelineModalOpen, setPipelineModalOpen] = useState(false);
  const [stageModalOpen, setStageModalOpen] = useState(false);
  const [cardModalOpen, setCardModalOpen] = useState(false);
  const [selectedColumnId, setSelectedColumnId] = useState<string>('');

  // Define loadColumns with useCallback first (before useEffects that use it)
  const loadColumns = useCallback(async (pipelineId: string) => {
    if (!pipelineId) return;
    try {
      setLoading(true);
      const columnsData = await columnsApi.listByPipeline(pipelineId);

      const columnsWithCards = await Promise.all(
        columnsData.map(async (column) => {
          const cards = await cardsApi.listByColumn(column.id);
          return {
            ...column,
            cards,
          };
        })
      );

      setColumns(columnsWithCards);
    } catch (error) {
      toast.error('Erro ao carregar colunas');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadPipelines = useCallback(async () => {
    try {
      setLoading(true);
      const data = await pipelinesApi.list({ is_active: true });
      setPipelines(data);

      if (data.length > 0) {
        setSelectedPipeline((current) => current || data[0].id);
      }
    } catch (error) {
      toast.error('Erro ao carregar pipelines');
    } finally {
      setLoading(false);
    }
  }, []);

  // Load initial data
  useEffect(() => {
    loadPipelines();
  }, [loadPipelines]);

  // Load columns when pipeline changes
  useEffect(() => {
    if (selectedPipeline) {
      loadColumns(selectedPipeline);
    }
  }, [selectedPipeline, loadColumns]);

  // Setup real-time subscriptions
  useEffect(() => {
    if (!selectedPipeline) return undefined;

    const subscription = cardsApi.subscribeToPipeline(selectedPipeline, () => {
      loadColumns(selectedPipeline);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [selectedPipeline, loadColumns]);

  const handleAddPipeline = () => {
    setPipelineModalOpen(true);
  };

  const handleAddStage = () => {
    setStageModalOpen(true);
  };

  const handleAddCard = (columnId: string) => {
    setSelectedColumnId(columnId);
    setSelectedCard(null);
    setCardModalOpen(true);
  };

  const handleCardClick = async (cardId: string) => {
    try {
      const card = await cardsApi.getById(cardId);
      if (card) {
        setSelectedCard(card);
        setSelectedColumnId(card.column_id);
        setCardModalOpen(true);
      }
    } catch (error) {
      toast.error('Erro ao carregar card');
    }
  };

  const handlePipelineChange = (pipelineId: string) => {
    setSelectedPipeline(pipelineId);
  };

  const handleSuccess = useCallback(() => {
    loadPipelines();
    if (selectedPipeline) {
      loadColumns(selectedPipeline);
    }
  }, [selectedPipeline, loadPipelines, loadColumns]);

  // Filtered columns based on search
  const filteredColumns = columns.map((column) => ({
    ...column,
    cards: column.cards.filter((card) =>
      card.title.toLowerCase().includes(searchQuery.toLowerCase())
    ),
  }));

  const renderHeader = () => (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={2}
      alignItems={{ sm: 'center' }}
      sx={{ mb: 3 }}
    >
      <Typography variant="h4" sx={{ flex: 1 }}>
        Kanban CRM
      </Typography>

      <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
        {/* Pipeline Selector */}
        <Select
          value={selectedPipeline}
          onChange={(e) => handlePipelineChange(e.target.value)}
          size="small"
          sx={{ minWidth: 200 }}
          disabled={loading}
        >
          {pipelines.map((pipeline) => (
            <MenuItem key={pipeline.id} value={pipeline.id}>
              <Stack direction="row" alignItems="center" spacing={1}>
                {pipeline.icon && <Iconify icon={pipeline.icon as any} width={20} />}
                <Typography variant="body2">{pipeline.name}</Typography>
              </Stack>
            </MenuItem>
          ))}
        </Select>

        <Button
          variant="outlined"
          startIcon={<Iconify icon={'mingcute:add-line' as any} />}
          onClick={handleAddPipeline}
        >
          Novo Pipeline
        </Button>
      </Stack>
    </Stack>
  );

  const renderToolbar = () => (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={2}
      alignItems={{ sm: 'center' }}
      sx={{ mb: 3 }}
    >
      {/* Search */}
      <TextField
        size="small"
        placeholder="Buscar cards..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <Iconify icon="eva:search-fill" />
              </InputAdornment>
            ),
          },
        }}
        sx={{ flexGrow: 1 }}
      />

      <Button
        variant="contained"
        startIcon={<Iconify icon={'mingcute:add-line' as any} />}
        onClick={handleAddStage}
        disabled={!selectedPipeline}
      >
        Novo Estágio
      </Button>
    </Stack>
  );

  const renderLoading = () => (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 400,
      }}
    >
      <CircularProgress />
    </Box>
  );

  const renderEmpty = () => (
    <EmptyContent
      filled
      title="Nenhum pipeline encontrado"
      description="Crie seu primeiro pipeline para começar a organizar seus cards"
      action={
        <Button
          variant="contained"
          startIcon={<Iconify icon={'mingcute:add-line' as any} />}
          onClick={handleAddPipeline}
        >
          Criar Pipeline
        </Button>
      }
      sx={{ py: 10 }}
    />
  );

  const renderBoard = () => (
    <Box
      sx={{
        display: 'flex',
        gap: 3,
        overflowX: 'auto',
        pb: 3,
        '&::-webkit-scrollbar': {
          height: 8,
        },
        '&::-webkit-scrollbar-thumb': {
          borderRadius: 4,
          bgcolor: (theme) => alpha(theme.palette.grey[600], 0.48),
        },
      }}
    >
      {filteredColumns.map((column) => (
        <CrmKanbanColumn
          key={column.id}
          column={column}
          onAddCard={() => handleAddCard(column.id)}
          onCardClick={handleCardClick}
        />
      ))}

      {/* Add Column Button */}
      <Box
        sx={{
          minWidth: 280,
          display: 'flex',
          alignItems: 'flex-start',
        }}
      >
        <Button
          fullWidth
          variant="outlined"
          startIcon={<Iconify icon={'mingcute:add-line' as any} />}
          onClick={handleAddStage}
          sx={{
            height: 48,
            borderStyle: 'dashed',
          }}
        >
          Adicionar Estágio
        </Button>
      </Box>
    </Box>
  );

  return (
    <>
      <DashboardContent maxWidth={false}>
        {renderHeader()}

        {!loading && pipelines.length > 0 && renderToolbar()}

        {loading ? renderLoading() : pipelines.length === 0 ? renderEmpty() : renderBoard()}
      </DashboardContent>

      {/* Modals */}
      <CrmKanbanPipelineModal
        open={pipelineModalOpen}
        onClose={() => setPipelineModalOpen(false)}
        organizationId={organizationId}
        onSuccess={handleSuccess}
      />

      <CrmKanbanStageModal
        open={stageModalOpen}
        onClose={() => setStageModalOpen(false)}
        pipelineId={selectedPipeline}
        onSuccess={handleSuccess}
      />

      <CrmKanbanCardModal
        open={cardModalOpen}
        onClose={() => {
          setCardModalOpen(false);
          setSelectedCard(null);
          setSelectedColumnId('');
        }}
        pipelineId={selectedPipeline}
        columnId={selectedColumnId}
        card={selectedCard}
        onSuccess={handleSuccess}
      />
    </>
  );
}
