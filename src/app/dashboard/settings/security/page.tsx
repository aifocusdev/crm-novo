'use client';

import { useState } from 'react';

import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CardHeader from '@mui/material/CardHeader';
import IconButton from '@mui/material/IconButton';
import CardContent from '@mui/material/CardContent';
import InputAdornment from '@mui/material/InputAdornment';
import CircularProgress from '@mui/material/CircularProgress';

import { paths } from 'src/routes/paths';

import { profileService } from 'src/services/profile';
import { DashboardContent } from 'src/layouts/dashboard';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

// ----------------------------------------------------------------------

export default function SecuritySettingsPage() {
  const [saving, setSaving] = useState(false);
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const handleChange = (field: keyof typeof formData) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: event.target.value,
    }));

    // Clear error
    setErrors((prev) => ({
      ...prev,
      [field]: '',
    }));
  };

  const toggleShowPassword = (field: keyof typeof showPassword) => {
    setShowPassword((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  const validateForm = () => {
    const newErrors = {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    };

    if (!formData.newPassword) {
      newErrors.newPassword = 'Nova senha e obrigatoria';
    } else if (formData.newPassword.length < 8) {
      newErrors.newPassword = 'A senha deve ter no minimo 8 caracteres';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Confirmacao de senha e obrigatoria';
    } else if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = 'As senhas nao coincidem';
    }

    setErrors(newErrors);

    return !Object.values(newErrors).some((error) => error);
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      setSaving(true);

      await profileService.changePassword(formData.newPassword);

      toast.success('Senha alterada com sucesso!');

      // Limpar formulario
      setFormData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (error) {
      console.error('Erro ao alterar senha:', error);
      toast.error('Erro ao alterar senha. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Seguranca"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Configuracoes' },
          { name: 'Seguranca' },
        ]}
        sx={{ mb: 3 }}
      />

      <Stack spacing={3} sx={{ maxWidth: 600 }}>
        {/* Change Password */}
        <Card>
          <CardHeader
            title="Alterar Senha"
            subheader="Atualize sua senha regularmente para manter sua conta segura"
          />
          <CardContent>
            <Stack spacing={3}>
              <TextField
                fullWidth
                label="Nova Senha"
                type={showPassword.new ? 'text' : 'password'}
                value={formData.newPassword}
                onChange={handleChange('newPassword')}
                error={!!errors.newPassword}
                helperText={errors.newPassword || 'Minimo de 8 caracteres'}
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => toggleShowPassword('new')} edge="end">
                          <Iconify icon={showPassword.new ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />

              <TextField
                fullWidth
                label="Confirmar Nova Senha"
                type={showPassword.confirm ? 'text' : 'password'}
                value={formData.confirmPassword}
                onChange={handleChange('confirmPassword')}
                error={!!errors.confirmPassword}
                helperText={errors.confirmPassword}
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => toggleShowPassword('confirm')} edge="end">
                          <Iconify icon={showPassword.confirm ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />

              <Button
                variant="contained"
                onClick={handleSubmit}
                disabled={saving}
                startIcon={saving ? <CircularProgress size={20} /> : <Iconify icon="solar:lock-password-outline" />}
              >
                {saving ? 'Alterando...' : 'Alterar Senha'}
              </Button>
            </Stack>
          </CardContent>
        </Card>

        {/* Security Tips */}
        <Card>
          <CardHeader title="Dicas de Seguranca" />
          <CardContent>
            <Stack spacing={2}>
              <Stack direction="row" spacing={2} alignItems="flex-start">
                <Iconify icon="solar:shield-check-bold" width={24} sx={{ color: 'success.main', flexShrink: 0 }} />
                <Typography variant="body2" color="text.secondary">
                  Use uma senha forte com pelo menos 8 caracteres, incluindo letras maiusculas, minusculas, numeros e simbolos.
                </Typography>
              </Stack>

              <Stack direction="row" spacing={2} alignItems="flex-start">
                <Iconify icon="solar:shield-check-bold" width={24} sx={{ color: 'success.main', flexShrink: 0 }} />
                <Typography variant="body2" color="text.secondary">
                  Nao reutilize senhas de outros servicos. Cada conta deve ter uma senha unica.
                </Typography>
              </Stack>

              <Stack direction="row" spacing={2} alignItems="flex-start">
                <Iconify icon="solar:shield-check-bold" width={24} sx={{ color: 'success.main', flexShrink: 0 }} />
                <Typography variant="body2" color="text.secondary">
                  Altere sua senha regularmente e nunca compartilhe suas credenciais com terceiros.
                </Typography>
              </Stack>

              <Stack direction="row" spacing={2} alignItems="flex-start">
                <Iconify icon="solar:shield-check-bold" width={24} sx={{ color: 'success.main', flexShrink: 0 }} />
                <Typography variant="body2" color="text.secondary">
                  Considere usar um gerenciador de senhas para criar e armazenar senhas seguras.
                </Typography>
              </Stack>
            </Stack>
          </CardContent>
        </Card>

        {/* Sessions */}
        <Card>
          <CardHeader
            title="Sessoes Ativas"
            subheader="Gerencie os dispositivos conectados a sua conta"
          />
          <CardContent>
            <Stack spacing={2}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Stack direction="row" spacing={2} alignItems="center">
                  <Iconify icon="solar:monitor-bold" width={24} sx={{ color: 'text.secondary' }} />
                  <Stack>
                    <Typography variant="subtitle2">Sessao Atual</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Este dispositivo - Ativo agora
                    </Typography>
                  </Stack>
                </Stack>

                <Typography variant="caption" color="success.main">
                  Ativo
                </Typography>
              </Stack>
            </Stack>

            <Button
              variant="outlined"
              color="error"
              startIcon={<Iconify icon="ic:round-power-settings-new" />}
              sx={{ mt: 3 }}
            >
              Encerrar todas as outras sessoes
            </Button>
          </CardContent>
        </Card>
      </Stack>
    </DashboardContent>
  );
}
