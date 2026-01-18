'use client';

import { useState, useCallback } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import InputLabel from '@mui/material/InputLabel';
import Typography from '@mui/material/Typography';
import DialogTitle from '@mui/material/DialogTitle';
import FormControl from '@mui/material/FormControl';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import CircularProgress from '@mui/material/CircularProgress';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

type Props = {
  open: boolean;
  onClose: () => void;
  onCreate: (name: string, instanceId: string, engine: 'GOWS' | 'WEBJS' | 'NOWEB') => Promise<void>;
};

const ENGINE_OPTIONS = [
  { value: 'GOWS', label: 'GOWS', description: 'Recomendado - Motor oficial' },
  { value: 'WEBJS', label: 'WEBJS', description: 'Alternativo - Estável' },
  { value: 'NOWEB', label: 'NOWEB', description: 'Experimental - Mais rápido' },
] as const;

export function WahaNewInstanceDialog({ open, onClose, onCreate }: Props) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    instanceId: '',
    engine: 'GOWS' as 'GOWS' | 'WEBJS' | 'NOWEB',
  });

  const handleChange = useCallback((field: string, value: any) => {
    setFormData((prev) => {
      const updated = { ...prev, [field]: value };

      // Auto-generate instanceId from name
      if (field === 'name') {
        const sanitized = value
          .toLowerCase()
          .trim()
          .replace(/\s+/g, '-')
          .replace(/[^a-z0-9-]/g, '');
        updated.instanceId = sanitized;
      }

      return updated;
    });
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!formData.name || !formData.instanceId) {
      return;
    }

    setLoading(true);
    try {
      await onCreate(formData.name, formData.instanceId, formData.engine);

      // Reset form
      setFormData({
        name: '',
        instanceId: '',
        engine: 'WEBJS',
      });

      onClose();
    } catch (error) {
      console.error('Erro ao criar instância:', error);
    } finally {
      setLoading(false);
    }
  }, [formData, onCreate, onClose]);

  const handleClose = useCallback(() => {
    if (!loading) {
      setFormData({
        name: '',
        instanceId: '',
        engine: 'WEBJS',
      });
      onClose();
    }
  }, [loading, onClose]);

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Stack direction="row" spacing={1} alignItems="center">
          <Iconify icon={'ic:baseline-whatsapp' as any} width={24} sx={{ color: 'success.main' }} />
          <span>Nova Instância WhatsApp</span>
        </Stack>
      </DialogTitle>

      <DialogContent>
        <Stack spacing={3} sx={{ pt: 1 }}>
          {/* Instance Name */}
          <TextField
            fullWidth
            label="Nome da Instância *"
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            placeholder="Ex: WhatsApp Vendas"
            helperText="Nome amigável para identificar esta instância"
            autoFocus
          />

          {/* Instance ID */}
          <TextField
            fullWidth
            label="ID da Instância *"
            value={formData.instanceId}
            onChange={(e) => handleChange('instanceId', e.target.value)}
            placeholder="Ex: whatsapp-vendas"
            helperText="Identificador único (gerado automaticamente do nome)"
            disabled={!formData.name}
          />

          {/* Engine Selector */}
          <FormControl fullWidth>
            <InputLabel>Motor de Execução</InputLabel>
            <Select
              value={formData.engine}
              onChange={(e) => handleChange('engine', e.target.value)}
              label="Motor de Execução"
            >
              {ENGINE_OPTIONS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  <Stack>
                    <Typography variant="body2">{option.label}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {option.description}
                    </Typography>
                  </Stack>
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Info Box */}
          <Box
            sx={{
              p: 2,
              borderRadius: 1.5,
              bgcolor: 'info.lighter',
            }}
          >
            <Stack direction="row" spacing={1} alignItems="flex-start">
              <Iconify
                icon={'solar:info-circle-bold' as any}
                width={20}
                sx={{ color: 'info.main', mt: 0.25 }}
              />
              <Typography variant="caption" color="info.dark">
                Após criar a instância, você precisará escanear o QR Code com seu WhatsApp para conectar.
              </Typography>
            </Stack>
          </Box>
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} disabled={loading}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={loading || !formData.name || !formData.instanceId}
          startIcon={
            loading ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              <Iconify icon={'mingcute:add-line' as any} />
            )
          }
        >
          Criar Instância
        </Button>
      </DialogActions>
    </Dialog>
  );
}
