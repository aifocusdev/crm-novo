'use client';

import type { WahaInstance } from 'src/services/chat';

import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';

import { Iconify } from 'src/components/iconify';
import { EmptyContent } from 'src/components/empty-content';

import { WahaInstanceCard } from './waha-instance-card';

// ----------------------------------------------------------------------

type Props = {
  instances: WahaInstance[];
  loading: boolean;
  onRefresh: () => Promise<void>;
  onCreate: () => void;
  onStart: (id: string) => Promise<void>;
  onStop: (id: string) => Promise<void>;
  onRestart: (id: string) => Promise<void>;
  onGetQRCode: (id: string) => Promise<void>;
};

export function WahaInstanceList({
  instances,
  loading,
  onRefresh,
  onCreate,
  onStart,
  onStop,
  onRestart,
  onGetQRCode,
}: Props) {
  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 400,
        }}
      >
        <Stack spacing={2} alignItems="center">
          <CircularProgress size={48} />
          <Typography variant="body2" color="text.secondary">
            Carregando instâncias...
          </Typography>
        </Stack>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header Actions */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ mb: 3 }}
      >
        <Typography variant="h6">
          Instâncias WhatsApp ({instances.length})
        </Typography>

        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            onClick={onRefresh}
            startIcon={<Iconify icon={'solar:refresh-bold' as any} />}
          >
            Atualizar
          </Button>

          <Button
            variant="contained"
            onClick={onCreate}
            startIcon={<Iconify icon={'mingcute:add-line' as any} />}
          >
            Nova Instância
          </Button>
        </Stack>
      </Stack>

      {/* Instances Grid */}
      {instances.length === 0 ? (
        <EmptyContent
          title="Nenhuma instância encontrada"
          description="Crie uma nova instância do WhatsApp para começar"
          action={
            <Button
              variant="contained"
              onClick={onCreate}
              startIcon={<Iconify icon={'mingcute:add-line' as any} />}
            >
              Criar Primeira Instância
            </Button>
          }
          sx={{ py: 10 }}
        />
      ) : (
        <Grid container spacing={3}>
          {instances.map((instance) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={instance.id}>
              <WahaInstanceCard
                instance={instance}
                onStart={onStart}
                onStop={onStop}
                onRestart={onRestart}
                onGetQRCode={onGetQRCode}
              />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}
