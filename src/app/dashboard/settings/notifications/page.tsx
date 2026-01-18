'use client';

import { useState } from 'react';

import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import CardHeader from '@mui/material/CardHeader';
import CardContent from '@mui/material/CardContent';
import FormControlLabel from '@mui/material/FormControlLabel';

import { paths } from 'src/routes/paths';

import { DashboardContent } from 'src/layouts/dashboard';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

// ----------------------------------------------------------------------

interface NotificationSettings {
  email: {
    taskAssigned: boolean;
    taskCompleted: boolean;
    taskOverdue: boolean;
    proposalAccepted: boolean;
    proposalRejected: boolean;
    contractSigned: boolean;
    contractExpiring: boolean;
    newMessage: boolean;
    weeklyReport: boolean;
  };
  push: {
    taskAssigned: boolean;
    taskCompleted: boolean;
    taskOverdue: boolean;
    proposalAccepted: boolean;
    proposalRejected: boolean;
    contractSigned: boolean;
    contractExpiring: boolean;
    newMessage: boolean;
  };
  inApp: {
    all: boolean;
    sound: boolean;
  };
}

export default function NotificationSettingsPage() {
  const [settings, setSettings] = useState<NotificationSettings>({
    email: {
      taskAssigned: true,
      taskCompleted: true,
      taskOverdue: true,
      proposalAccepted: true,
      proposalRejected: true,
      contractSigned: true,
      contractExpiring: true,
      newMessage: false,
      weeklyReport: true,
    },
    push: {
      taskAssigned: true,
      taskCompleted: false,
      taskOverdue: true,
      proposalAccepted: true,
      proposalRejected: true,
      contractSigned: true,
      contractExpiring: true,
      newMessage: true,
    },
    inApp: {
      all: true,
      sound: false,
    },
  });

  const handleEmailChange = (field: keyof NotificationSettings['email']) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setSettings((prev) => ({
      ...prev,
      email: {
        ...prev.email,
        [field]: event.target.checked,
      },
    }));
  };

  const handlePushChange = (field: keyof NotificationSettings['push']) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setSettings((prev) => ({
      ...prev,
      push: {
        ...prev.push,
        [field]: event.target.checked,
      },
    }));
  };

  const handleInAppChange = (field: keyof NotificationSettings['inApp']) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setSettings((prev) => ({
      ...prev,
      inApp: {
        ...prev.inApp,
        [field]: event.target.checked,
      },
    }));
  };

  const handleSave = () => {
    // TODO: Save to backend
    toast.success('Configuracoes salvas com sucesso!');
  };

  const notificationTypes = [
    { key: 'taskAssigned', label: 'Tarefa atribuida', description: 'Quando uma tarefa e atribuida a voce' },
    { key: 'taskCompleted', label: 'Tarefa concluida', description: 'Quando uma tarefa que voce criou e concluida' },
    { key: 'taskOverdue', label: 'Tarefa atrasada', description: 'Quando uma tarefa passa da data de vencimento' },
    { key: 'proposalAccepted', label: 'Proposta aceita', description: 'Quando uma proposta e aceita pelo cliente' },
    { key: 'proposalRejected', label: 'Proposta rejeitada', description: 'Quando uma proposta e rejeitada' },
    { key: 'contractSigned', label: 'Contrato assinado', description: 'Quando um contrato e assinado' },
    { key: 'contractExpiring', label: 'Contrato expirando', description: 'Quando um contrato esta proximo do vencimento' },
    { key: 'newMessage', label: 'Nova mensagem', description: 'Quando voce recebe uma nova mensagem' },
  ];

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Configuracoes de Notificacoes"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Configuracoes' },
          { name: 'Notificacoes' },
        ]}
        sx={{ mb: 3 }}
      />

      <Stack spacing={3}>
        {/* In-App Notifications */}
        <Card>
          <CardHeader
            title="Notificacoes no App"
            subheader="Configuracoes gerais para notificacoes dentro do sistema"
          />
          <CardContent>
            <Stack spacing={2}>
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.inApp.all}
                    onChange={handleInAppChange('all')}
                  />
                }
                label={
                  <Stack>
                    <Typography variant="subtitle2">Ativar notificacoes no app</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Receba notificacoes em tempo real enquanto usa o sistema
                    </Typography>
                  </Stack>
                }
                sx={{ alignItems: 'flex-start', m: 0 }}
              />

              <Divider />

              <FormControlLabel
                control={
                  <Switch
                    checked={settings.inApp.sound}
                    onChange={handleInAppChange('sound')}
                    disabled={!settings.inApp.all}
                  />
                }
                label={
                  <Stack>
                    <Typography variant="subtitle2">Som de notificacao</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Tocar som ao receber novas notificacoes
                    </Typography>
                  </Stack>
                }
                sx={{ alignItems: 'flex-start', m: 0 }}
              />
            </Stack>
          </CardContent>
        </Card>

        {/* Email Notifications */}
        <Card>
          <CardHeader
            title="Notificacoes por Email"
            subheader="Escolha quais notificacoes deseja receber por email"
            action={
              <Iconify icon="solar:letter-bold" width={24} sx={{ color: 'text.secondary' }} />
            }
          />
          <CardContent>
            <Stack spacing={2}>
              {notificationTypes.map((type) => (
                <FormControlLabel
                  key={type.key}
                  control={
                    <Switch
                      checked={settings.email[type.key as keyof NotificationSettings['email']]}
                      onChange={handleEmailChange(type.key as keyof NotificationSettings['email'])}
                    />
                  }
                  label={
                    <Stack>
                      <Typography variant="subtitle2">{type.label}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {type.description}
                      </Typography>
                    </Stack>
                  }
                  sx={{ alignItems: 'flex-start', m: 0, py: 1 }}
                />
              ))}

              <Divider />

              <FormControlLabel
                control={
                  <Switch
                    checked={settings.email.weeklyReport}
                    onChange={handleEmailChange('weeklyReport')}
                  />
                }
                label={
                  <Stack>
                    <Typography variant="subtitle2">Relatorio semanal</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Receba um resumo semanal das suas atividades
                    </Typography>
                  </Stack>
                }
                sx={{ alignItems: 'flex-start', m: 0, py: 1 }}
              />
            </Stack>
          </CardContent>
        </Card>

        {/* Push Notifications */}
        <Card>
          <CardHeader
            title="Notificacoes Push"
            subheader="Notificacoes do navegador (requer permissao)"
            action={
              <Iconify icon="solar:danger-triangle-bold" width={24} sx={{ color: 'text.secondary' }} />
            }
          />
          <CardContent>
            <Stack spacing={2}>
              {notificationTypes.map((type) => (
                <FormControlLabel
                  key={type.key}
                  control={
                    <Switch
                      checked={settings.push[type.key as keyof NotificationSettings['push']]}
                      onChange={handlePushChange(type.key as keyof NotificationSettings['push'])}
                    />
                  }
                  label={
                    <Stack>
                      <Typography variant="subtitle2">{type.label}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {type.description}
                      </Typography>
                    </Stack>
                  }
                  sx={{ alignItems: 'flex-start', m: 0, py: 1 }}
                />
              ))}
            </Stack>
          </CardContent>
        </Card>

        {/* Actions */}
        <Stack direction="row" justifyContent="flex-end" spacing={2}>
          <Button variant="outlined">
            Restaurar Padrao
          </Button>

          <Button
            variant="contained"
            onClick={handleSave}
            startIcon={<Iconify icon="solar:check-circle-bold" />}
          >
            Salvar Configuracoes
          </Button>
        </Stack>
      </Stack>
    </DashboardContent>
  );
}
