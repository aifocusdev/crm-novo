'use client';

import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Typography from '@mui/material/Typography';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import LinearProgress from '@mui/material/LinearProgress';
import CircularProgress from '@mui/material/CircularProgress';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

type Props = {
  open: boolean;
  onClose: () => void;
  instanceId: string;
  instanceName: string;
  onFetchQRCode: (instanceId: string) => Promise<string | null>;
};

const REFRESH_INTERVAL = 5000; // 5 seconds

export function WahaQRCodeDialog({ open, onClose, instanceId, instanceName, onFetchQRCode }: Props) {
  const [qrCode, setQRCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(REFRESH_INTERVAL / 1000);

  const fetchQRCode = useCallback(async () => {
    if (!open || !instanceId) return;

    setLoading(true);
    setError(null);

    try {
      const qr = await onFetchQRCode(instanceId);
      setQRCode(qr);

      if (!qr) {
        setError('QR Code não disponível. A instância pode já estar conectada.');
      }
    } catch (err) {
      console.error('Erro ao buscar QR Code:', err);
      setError('Erro ao buscar QR Code. Tente novamente.');
      setQRCode(null);
    } finally {
      setLoading(false);
      setCountdown(REFRESH_INTERVAL / 1000);
    }
  }, [open, instanceId, onFetchQRCode]);

  // Initial fetch
  useEffect(() => {
    if (open) {
      fetchQRCode();
    } else {
      setQRCode(null);
      setError(null);
      setCountdown(REFRESH_INTERVAL / 1000);
    }
  }, [open, fetchQRCode]);

  // Auto-refresh every 5 seconds
  useEffect(() => {
    if (!open || error) return undefined;

    const interval = setInterval(() => {
      fetchQRCode();
    }, REFRESH_INTERVAL);

    return () => clearInterval(interval);
  }, [open, error, fetchQRCode]);

  // Countdown timer
  useEffect(() => {
    if (!open || error) return undefined;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        const next = prev - 1;
        return next <= 0 ? REFRESH_INTERVAL / 1000 : next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [open, error]);

  const handleRefresh = useCallback(() => {
    fetchQRCode();
  }, [fetchQRCode]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Stack direction="row" spacing={1} alignItems="center">
          <Iconify icon={'solar:qr-code-bold' as any} width={24} sx={{ color: 'warning.main' }} />
          <span>Conectar WhatsApp</span>
        </Stack>
      </DialogTitle>

      <DialogContent>
        <Stack spacing={3}>
          {/* Instance Name */}
          <Box
            sx={{
              p: 2,
              borderRadius: 1.5,
              bgcolor: 'background.neutral',
              textAlign: 'center',
            }}
          >
            <Typography variant="subtitle2" color="text.secondary">
              Instância
            </Typography>
            <Typography variant="h6">{instanceName}</Typography>
          </Box>

          {/* Instructions */}
          <Box
            sx={{
              p: 2,
              borderRadius: 1.5,
              bgcolor: 'info.lighter',
            }}
          >
            <Stack spacing={1.5}>
              <Stack direction="row" spacing={1} alignItems="flex-start">
                <Iconify
                  icon={'solar:info-circle-bold' as any}
                  width={20}
                  sx={{ color: 'info.main', mt: 0.25 }}
                />
                <Typography variant="subtitle2" color="info.dark">
                  Como conectar:
                </Typography>
              </Stack>
              <Stack spacing={1} sx={{ pl: 3.5 }}>
                <Typography variant="caption" color="info.dark">
                  1. Abra o WhatsApp no seu celular
                </Typography>
                <Typography variant="caption" color="info.dark">
                  2. Toque em Mais opções ou Configurações
                </Typography>
                <Typography variant="caption" color="info.dark">
                  3. Toque em Aparelhos conectados
                </Typography>
                <Typography variant="caption" color="info.dark">
                  4. Toque em Conectar um aparelho
                </Typography>
                <Typography variant="caption" color="info.dark">
                  5. Aponte seu celular para esta tela para escanear o QR Code
                </Typography>
              </Stack>
            </Stack>
          </Box>

          {/* QR Code Display */}
          <Box
            sx={{
              p: 3,
              borderRadius: 2,
              bgcolor: 'background.neutral',
              textAlign: 'center',
              minHeight: 300,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {loading && !qrCode ? (
              <Stack spacing={2} alignItems="center">
                <CircularProgress size={48} />
                <Typography variant="body2" color="text.secondary">
                  Gerando QR Code...
                </Typography>
              </Stack>
            ) : error ? (
              <Stack spacing={2} alignItems="center">
                <Iconify
                  icon={'solar:close-circle-bold' as any}
                  width={64}
                  sx={{ color: 'error.main' }}
                />
                <Typography variant="body2" color="error">
                  {error}
                </Typography>
                <Button
                  variant="outlined"
                  onClick={handleRefresh}
                  startIcon={<Iconify icon={'solar:refresh-bold' as any} />}
                >
                  Tentar Novamente
                </Button>
              </Stack>
            ) : qrCode ? (
              <Box>
                <img
                  src={qrCode}
                  alt="QR Code WhatsApp"
                  style={{
                    width: '100%',
                    maxWidth: 280,
                    height: 'auto',
                    display: 'block',
                  }}
                />
                {/* Auto-refresh indicator */}
                <Stack spacing={1} sx={{ mt: 2 }}>
                  <LinearProgress
                    variant="determinate"
                    value={(countdown / (REFRESH_INTERVAL / 1000)) * 100}
                    sx={{ borderRadius: 1 }}
                  />
                  <Typography variant="caption" color="text.secondary">
                    Atualizando em {countdown}s...
                  </Typography>
                </Stack>
              </Box>
            ) : (
              <Stack spacing={2} alignItems="center">
                <Iconify
                  icon={'solar:qr-code-bold' as any}
                  width={64}
                  sx={{ color: 'text.disabled' }}
                />
                <Typography variant="body2" color="text.secondary">
                  QR Code não disponível
                </Typography>
              </Stack>
            )}
          </Box>

          {/* Warning */}
          <Box
            sx={{
              p: 2,
              borderRadius: 1.5,
              bgcolor: 'warning.lighter',
            }}
          >
            <Stack direction="row" spacing={1} alignItems="flex-start">
              <Iconify
                icon={'solar:shield-warning-bold' as any}
                width={20}
                sx={{ color: 'warning.main', mt: 0.25 }}
              />
              <Typography variant="caption" color="warning.dark">
                Não compartilhe este QR Code com ninguém. Ele dá acesso total ao seu WhatsApp.
              </Typography>
            </Stack>
          </Box>
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} variant="outlined">
          Fechar
        </Button>
        <Button
          onClick={handleRefresh}
          startIcon={<Iconify icon={'solar:refresh-bold' as any} />}
          disabled={loading}
        >
          Atualizar QR Code
        </Button>
      </DialogActions>
    </Dialog>
  );
}
