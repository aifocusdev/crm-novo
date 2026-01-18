'use client';

import type { WahaInstance } from 'src/services/chat';

import { useBoolean } from 'minimal-shared/hooks';
import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import AlertTitle from '@mui/material/AlertTitle';
import CardContent from '@mui/material/CardContent';

import { paths } from 'src/routes/paths';

import { wahaApi } from 'src/services/chat';

import { Iconify } from 'src/components/iconify';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { WahaInstanceList } from '../waha-instance-list';
import { WahaQRCodeDialog } from '../waha-qr-code-dialog';
import { WahaNewInstanceDialog } from '../waha-new-instance-dialog';

// ----------------------------------------------------------------------

export function WahaAdminView() {
  const [instances, setInstances] = useState<WahaInstance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const newInstanceDialog = useBoolean();
  const qrCodeDialog = useBoolean();

  const [selectedInstanceForQR, setSelectedInstanceForQR] = useState<{
    id: string;
    name: string;
  } | null>(null);

  // Load instances
  const loadInstances = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await wahaApi.listInstances();
      setInstances(data);
    } catch (err: any) {
      console.error('Erro ao carregar instâncias:', err);
      setError(err.message || 'Erro ao carregar instâncias do WhatsApp');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInstances();
  }, [loadInstances]);

  // Create instance
  const handleCreateInstance = useCallback(
    async (name: string, instanceId: string, engine: 'GOWS' | 'WEBJS' | 'NOWEB') => {
      try {
        await wahaApi.createAndStartInstance(instanceId, { engine });
        // Aguarda um pouco para garantir que a instância foi iniciada
        await new Promise((resolve) => setTimeout(resolve, 1500));
        await loadInstances();
      } catch (err: any) {
        console.error('Erro ao criar instância:', err);
        throw new Error(err.message || 'Erro ao criar instância');
      }
    },
    [loadInstances]
  );

  // Start instance
  const handleStartInstance = useCallback(
    async (id: string) => {
      try {
        await wahaApi.startInstance(id);
        await loadInstances();
      } catch (err: any) {
        console.error('Erro ao iniciar instância:', err);
        throw new Error(err.message || 'Erro ao iniciar instância');
      }
    },
    [loadInstances]
  );

  // Stop instance
  const handleStopInstance = useCallback(
    async (id: string) => {
      try {
        await wahaApi.stopInstance(id);
        await loadInstances();
      } catch (err: any) {
        console.error('Erro ao parar instância:', err);
        throw new Error(err.message || 'Erro ao parar instância');
      }
    },
    [loadInstances]
  );

  // Restart instance
  const handleRestartInstance = useCallback(
    async (id: string) => {
      try {
        await wahaApi.stopInstance(id);
        // Wait a bit before starting again
        await new Promise((resolve) => setTimeout(resolve, 2000));
        await wahaApi.startInstance(id);
        await loadInstances();
      } catch (err: any) {
        console.error('Erro ao reiniciar instância:', err);
        throw new Error(err.message || 'Erro ao reiniciar instância');
      }
    },
    [loadInstances]
  );

  // Get QR Code
  const handleGetQRCode = useCallback(
    async (id: string) => {
      const instance = instances.find((i) => i.id === id);
      if (instance) {
        setSelectedInstanceForQR({
          id: instance.id,
          name: instance.name,
        });
        qrCodeDialog.onTrue();
      }
    },
    [instances, qrCodeDialog]
  );

  // Fetch QR Code
  const handleFetchQRCode = useCallback(async (instanceId: string) => {
    try {
      const qrCode = await wahaApi.getQRCode(instanceId);
      return qrCode;
    } catch (err: any) {
      console.error('Erro ao buscar QR Code:', err);
      throw new Error(err.message || 'Erro ao buscar QR Code');
    }
  }, []);

  // Calculate stats
  const stats = {
    total: instances.length,
    working: instances.filter((i) => i.status === 'WORKING').length,
    failed: instances.filter((i) => i.status === 'FAILED').length,
    scanQR: instances.filter((i) => i.status === 'SCAN_QR_CODE').length,
  };

  return (
    <Container maxWidth="xl">
      <CustomBreadcrumbs
        heading="Administração WhatsApp"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Chat', href: paths.dashboard.chat.root },
          { name: 'Administração WhatsApp' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          <AlertTitle>Erro ao conectar com WAHA</AlertTitle>
          {error}
          <Box sx={{ mt: 2 }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              Verifique:
            </Typography>
            <Typography variant="body2" component="ul" sx={{ pl: 2, mt: 1 }}>
              <li>Se o servidor WAHA está rodando em http://localhost:3003</li>
              <li>Se a API Key está configurada corretamente no .env.local</li>
              <li>Se consegue acessar: http://localhost:3003/api/sessions no navegador</li>
            </Typography>
          </Box>
        </Alert>
      )}

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Stack spacing={1}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Iconify icon={'solar:server-bold' as any} width={24} sx={{ color: 'primary.main' }} />
                  <Typography variant="subtitle2" color="text.secondary">
                    Total
                  </Typography>
                </Stack>
                <Typography variant="h3">{stats.total}</Typography>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Stack spacing={1}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Iconify
                    icon={'solar:check-circle-bold' as any}
                    width={24}
                    sx={{ color: 'success.main' }}
                  />
                  <Typography variant="subtitle2" color="text.secondary">
                    Ativas
                  </Typography>
                </Stack>
                <Typography variant="h3" color="success.main">
                  {stats.working}
                </Typography>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Stack spacing={1}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Iconify icon={'solar:close-circle-bold' as any} width={24} sx={{ color: 'error.main' }} />
                  <Typography variant="subtitle2" color="text.secondary">
                    Com Erro
                  </Typography>
                </Stack>
                <Typography variant="h3" color="error.main">
                  {stats.failed}
                </Typography>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Stack spacing={1}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Iconify icon={'solar:qr-code-bold' as any} width={24} sx={{ color: 'warning.main' }} />
                  <Typography variant="subtitle2" color="text.secondary">
                    Aguardando Scan
                  </Typography>
                </Stack>
                <Typography variant="h3" color="warning.main">
                  {stats.scanQR}
                </Typography>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Connection Info */}
      {!loading && instances.length === 0 && !error && (
        <Alert severity="info" sx={{ mb: 3 }}>
          <AlertTitle>Bem-vindo ao Gerenciador WAHA</AlertTitle>
          Voce ainda nao possui instancias do WhatsApp configuradas. Clique em &quot;Nova Instancia&quot; para comecar.
        </Alert>
      )}

      {/* Instance List */}
      <Box
        sx={{
          bgcolor: 'background.paper',
          borderRadius: 2,
          p: 3,
          border: (theme) => `solid 1px ${theme.palette.divider}`,
        }}
      >
        <WahaInstanceList
          instances={instances}
          loading={loading}
          onRefresh={loadInstances}
          onCreate={newInstanceDialog.onTrue}
          onStart={handleStartInstance}
          onStop={handleStopInstance}
          onRestart={handleRestartInstance}
          onGetQRCode={handleGetQRCode}
        />
      </Box>

      {/* New Instance Dialog */}
      <WahaNewInstanceDialog
        open={newInstanceDialog.value}
        onClose={newInstanceDialog.onFalse}
        onCreate={handleCreateInstance}
      />

      {/* QR Code Dialog */}
      {selectedInstanceForQR && (
        <WahaQRCodeDialog
          open={qrCodeDialog.value}
          onClose={qrCodeDialog.onFalse}
          instanceId={selectedInstanceForQR.id}
          instanceName={selectedInstanceForQR.name}
          onFetchQRCode={handleFetchQRCode}
        />
      )}
    </Container>
  );
}
