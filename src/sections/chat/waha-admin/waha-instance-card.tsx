'use client';

import type { WahaInstance } from 'src/services/chat';

import { useState } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import CircularProgress from '@mui/material/CircularProgress';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

type Props = {
  instance: WahaInstance;
  onStart: (id: string) => Promise<void>;
  onStop: (id: string) => Promise<void>;
  onRestart: (id: string) => Promise<void>;
  onGetQRCode: (id: string) => Promise<void>;
};

const STATUS_CONFIG = {
  WORKING: { label: 'Conectado', color: 'success' as const, icon: 'solar:check-circle-bold' },
  FAILED: { label: 'Erro', color: 'error' as const, icon: 'solar:close-circle-bold' },
  SCAN_QR_CODE: { label: 'Aguardando QR Code', color: 'warning' as const, icon: 'solar:qr-code-bold' },
  STARTING: { label: 'Iniciando', color: 'info' as const, icon: 'solar:restart-bold' },
  STOPPED: { label: 'Parado', color: 'default' as const, icon: 'solar:pause-circle-bold' },
};

export function WahaInstanceCard({ instance, onStart, onStop, onRestart, onGetQRCode }: Props) {
  const [loading, setLoading] = useState<string | null>(null);

  const statusConfig = STATUS_CONFIG[instance.status] || STATUS_CONFIG.STOPPED;

  const handleAction = async (action: () => Promise<void>, actionName: string) => {
    try {
      setLoading(actionName);
      await action();
    } catch (error) {
      console.error(`Erro ao executar ${actionName}:`, error);
    } finally {
      setLoading(null);
    }
  };

  const isWorking = instance.status === 'WORKING';
  const isScanQR = instance.status === 'SCAN_QR_CODE';
  const isStopped = instance.status === 'STOPPED' || instance.status === 'FAILED';

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'visible',
      }}
    >
      <CardHeader
        title={
          <Stack direction="row" alignItems="center" spacing={1}>
            <Iconify icon={'ic:baseline-whatsapp' as any} width={24} sx={{ color: 'success.main' }} />
            <Typography variant="h6" noWrap>
              {instance.name}
            </Typography>
          </Stack>
        }
        subheader={
          <Typography variant="caption" color="text.secondary" noWrap>
            ID: {instance.id}
          </Typography>
        }
        action={
          <Tooltip title="Atualizar status">
            <IconButton
              size="small"
              onClick={() => handleAction(() => onRestart(instance.id), 'refresh')}
              disabled={!!loading}
            >
              <Iconify icon={'solar:refresh-bold' as any} width={20} />
            </IconButton>
          </Tooltip>
        }
        sx={{ pb: 2 }}
      />

      <CardContent sx={{ flex: 1, pt: 0 }}>
        <Stack spacing={2}>
          {/* Status Badge */}
          <Stack direction="row" spacing={1} alignItems="center">
            <Iconify icon={statusConfig.icon as any} width={20} />
            <Label variant="soft" color={statusConfig.color}>
              {statusConfig.label}
            </Label>
          </Stack>

          {/* Engine Info */}
          {instance.engine && (
            <Stack direction="row" spacing={1} alignItems="center">
              <Iconify icon={'solar:settings-bold' as any} width={16} sx={{ color: 'text.secondary' }} />
              <Typography variant="caption" color="text.secondary">
                Engine: {instance.engine}
              </Typography>
            </Stack>
          )}

          {/* QR Code Indicator */}
          {isScanQR && (
            <Box
              sx={{
                p: 2,
                borderRadius: 1.5,
                bgcolor: 'warning.lighter',
                textAlign: 'center',
              }}
            >
              <Iconify icon={'solar:qr-code-bold' as any} width={48} sx={{ color: 'warning.main', mb: 1 }} />
              <Typography variant="caption" color="warning.dark" display="block">
                Clique em &quot;Ver QR Code&quot; para escanear
              </Typography>
            </Box>
          )}

          {/* Working Indicator */}
          {isWorking && (
            <Box
              sx={{
                p: 2,
                borderRadius: 1.5,
                bgcolor: 'success.lighter',
                textAlign: 'center',
              }}
            >
              <Iconify icon={'solar:check-circle-bold' as any} width={48} sx={{ color: 'success.main', mb: 1 }} />
              <Typography variant="caption" color="success.dark" display="block">
                Instância conectada e funcionando
              </Typography>
            </Box>
          )}
        </Stack>
      </CardContent>

      <CardActions sx={{ p: 2, pt: 0, gap: 1, flexWrap: 'wrap' }}>
        {/* Start Button */}
        {isStopped && (
          <Button
            size="small"
            variant="contained"
            color="success"
            onClick={() => handleAction(() => onStart(instance.id), 'start')}
            disabled={!!loading}
            startIcon={
              loading === 'start' ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <Iconify icon={'solar:play-bold' as any} />
              )
            }
          >
            Iniciar
          </Button>
        )}

        {/* Stop Button */}
        {!isStopped && (
          <Button
            size="small"
            variant="outlined"
            color="error"
            onClick={() => handleAction(() => onStop(instance.id), 'stop')}
            disabled={!!loading}
            startIcon={
              loading === 'stop' ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <Iconify icon={'solar:stop-bold' as any} />
              )
            }
          >
            Parar
          </Button>
        )}

        {/* Restart Button */}
        {isWorking && (
          <Button
            size="small"
            variant="outlined"
            onClick={() => handleAction(() => onRestart(instance.id), 'restart')}
            disabled={!!loading}
            startIcon={
              loading === 'restart' ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <Iconify icon={'solar:restart-bold' as any} />
              )
            }
          >
            Reiniciar
          </Button>
        )}

        {/* QR Code Button */}
        {isScanQR && (
          <Button
            size="small"
            variant="contained"
            color="warning"
            onClick={() => handleAction(() => onGetQRCode(instance.id), 'qr')}
            disabled={!!loading}
            startIcon={
              loading === 'qr' ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <Iconify icon={'solar:qr-code-bold' as any} />
              )
            }
          >
            Ver QR Code
          </Button>
        )}
      </CardActions>
    </Card>
  );
}
