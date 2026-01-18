'use client';

import { useBoolean } from 'minimal-shared/hooks';
import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Switch from '@mui/material/Switch';
import Divider from '@mui/material/Divider';
import Container from '@mui/material/Container';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import CardContent from '@mui/material/CardContent';
import InputAdornment from '@mui/material/InputAdornment';
import FormControlLabel from '@mui/material/FormControlLabel';

import { paths } from 'src/routes/paths';

import { wahaApi } from 'src/services/chat';

import { Iconify } from 'src/components/iconify';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

// ----------------------------------------------------------------------

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel({ children, value, index }: TabPanelProps) {
  return (
    <div role="tabpanel" hidden={value !== index}>
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

// ----------------------------------------------------------------------

export function ChatSettingsView() {
  const [currentTab, setCurrentTab] = useState(0);
  const [wahaStatus, setWahaStatus] = useState<'connected' | 'disconnected' | 'checking'>('checking');
  const [wahaConfig, setWahaConfig] = useState({
    apiUrl: '',
    apiKey: '',
  });

  const showApiKey = useBoolean();
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Check WAHA connection
  const checkWahaConnection = useCallback(async () => {
    setWahaStatus('checking');
    try {
      const isConnected = await wahaApi.checkConnection();
      setWahaStatus(isConnected ? 'connected' : 'disconnected');
    } catch {
      setWahaStatus('disconnected');
    }
  }, []);

  useEffect(() => {
    checkWahaConnection();
    // Load saved config from env vars (display only)
    const config = wahaApi.getConfig();
    setWahaConfig({
      apiUrl: config.apiUrl || '',
      apiKey: config.hasApiKey ? '••••••••••••••••' : '',
    });
  }, [checkWahaConnection]);

  const handleSaveWahaConfig = () => {
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const TABS = [
    {
      value: 0,
      label: 'WhatsApp (WAHA)',
      icon: <Iconify icon={'ic:baseline-whatsapp' as any} width={20} />,
    },
    {
      value: 1,
      label: 'Geral',
      icon: <Iconify icon={'solar:settings-bold' as any} width={20} />,
    },
    {
      value: 2,
      label: 'Notificações',
      icon: <Iconify icon={'solar:bell-bold' as any} width={20} />,
    },
  ];

  return (
    <Container maxWidth="lg">
      <CustomBreadcrumbs
        heading="Configurações do Chat"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Chat', href: paths.dashboard.chat.root },
          { name: 'Configurações' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <Card>
        <Tabs
          value={currentTab}
          onChange={(_, newValue) => setCurrentTab(newValue)}
          sx={{
            px: 3,
            pt: 2,
            borderBottom: (theme) => `solid 1px ${theme.palette.divider}`,
          }}
        >
          {TABS.map((tab) => (
            <Tab
              key={tab.value}
              value={tab.value}
              label={tab.label}
              icon={tab.icon}
              iconPosition="start"
            />
          ))}
        </Tabs>

        <CardContent sx={{ p: 3 }}>
          {/* WAHA Settings */}
          <TabPanel value={currentTab} index={0}>
            <Stack spacing={3}>
              {/* Connection Status */}
              <Box>
                <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
                  <Typography variant="h6">Status da Conexão</Typography>
                  {wahaStatus === 'checking' && (
                    <Chip
                      label="Verificando..."
                      size="small"
                      color="default"
                      icon={<Iconify icon={'eos-icons:loading' as any} width={16} />}
                    />
                  )}
                  {wahaStatus === 'connected' && (
                    <Chip
                      label="Conectado"
                      size="small"
                      color="success"
                      icon={<Iconify icon={'solar:check-circle-bold' as any} width={16} />}
                    />
                  )}
                  {wahaStatus === 'disconnected' && (
                    <Chip
                      label="Desconectado"
                      size="small"
                      color="error"
                      icon={<Iconify icon={'solar:close-circle-bold' as any} width={16} />}
                    />
                  )}
                </Stack>

                <Button
                  variant="outlined"
                  size="small"
                  onClick={checkWahaConnection}
                  startIcon={<Iconify icon={'solar:refresh-bold' as any} />}
                  disabled={wahaStatus === 'checking'}
                >
                  Testar Conexão
                </Button>
              </Box>

              <Divider />

              {/* WAHA Configuration */}
              <Box>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Configuração do WAHA
                </Typography>

                <Stack spacing={3}>
                  <TextField
                    fullWidth
                    label="URL da API WAHA"
                    placeholder="http://localhost:3003"
                    value={wahaConfig.apiUrl}
                    onChange={(e) => setWahaConfig({ ...wahaConfig, apiUrl: e.target.value })}
                    helperText="URL do servidor WAHA (Docker ou Cloud)"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Iconify icon={'solar:server-bold' as any} width={20} />
                        </InputAdornment>
                      ),
                    }}
                  />

                  <TextField
                    fullWidth
                    label="API Key"
                    type={showApiKey.value ? 'text' : 'password'}
                    placeholder="••••••••••••••••"
                    value={wahaConfig.apiKey}
                    onChange={(e) => setWahaConfig({ ...wahaConfig, apiKey: e.target.value })}
                    helperText="Chave de autenticação configurada no WAHA"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Iconify icon={'solar:key-bold' as any} width={20} />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={showApiKey.onToggle} edge="end">
                            <Iconify icon={(showApiKey.value ? 'solar:eye-bold' : 'solar:eye-closed-bold') as any} />
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                </Stack>
              </Box>

              <Divider />

              {/* Quick Links */}
              <Box>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Ações Rápidas
                </Typography>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <Button
                    variant="contained"
                    startIcon={<Iconify icon={'ic:baseline-whatsapp' as any} />}
                    href={paths.dashboard.chat.wahaAdmin}
                  >
                    Gerenciar Instâncias WhatsApp
                  </Button>

                  <Button
                    variant="outlined"
                    startIcon={<Iconify icon={'solar:book-bold' as any} />}
                    href="https://waha.devlike.pro/"
                    target="_blank"
                  >
                    Documentação WAHA
                  </Button>
                </Stack>
              </Box>

              {saveSuccess && (
                <Alert severity="success">
                  Configurações salvas com sucesso!
                </Alert>
              )}

              <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  variant="contained"
                  onClick={handleSaveWahaConfig}
                  startIcon={<Iconify icon={'solar:diskette-bold' as any} />}
                >
                  Salvar Configurações
                </Button>
              </Box>
            </Stack>
          </TabPanel>

          {/* General Settings */}
          <TabPanel value={currentTab} index={1}>
            <Stack spacing={3}>
              <Typography variant="h6">Configurações Gerais do Chat</Typography>

              <FormControlLabel
                control={<Switch defaultChecked />}
                label="Habilitar notificações sonoras para novas mensagens"
              />

              <FormControlLabel
                control={<Switch defaultChecked />}
                label="Mostrar prévia das mensagens na lista de conversas"
              />

              <FormControlLabel
                control={<Switch defaultChecked />}
                label="Marcar como lida ao abrir conversa"
              />

              <FormControlLabel
                control={<Switch />}
                label="Modo escuro no painel de chat"
              />

              <Divider />

              <Box>
                <Typography variant="subtitle1" sx={{ mb: 2 }}>
                  Atribuição Automática
                </Typography>

                <FormControlLabel
                  control={<Switch />}
                  label="Atribuir automaticamente novas conversas ao primeiro atendente disponível"
                />

                <FormControlLabel
                  control={<Switch defaultChecked />}
                  label="Notificar atendentes sobre novas conversas não atribuídas"
                />
              </Box>

              <Divider />

              <Box>
                <Typography variant="subtitle1" sx={{ mb: 2 }}>
                  Mensagens Automáticas
                </Typography>

                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Mensagem de Boas-vindas"
                  placeholder="Olá! Seja bem-vindo ao nosso atendimento..."
                  helperText="Esta mensagem será enviada automaticamente quando um novo contato iniciar uma conversa"
                />

                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Mensagem de Ausência"
                  placeholder="No momento estamos fora do horário de atendimento..."
                  helperText="Esta mensagem será enviada fora do horário de atendimento"
                  sx={{ mt: 2 }}
                />
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  variant="contained"
                  startIcon={<Iconify icon={'solar:diskette-bold' as any} />}
                >
                  Salvar Configurações
                </Button>
              </Box>
            </Stack>
          </TabPanel>

          {/* Notification Settings */}
          <TabPanel value={currentTab} index={2}>
            <Stack spacing={3}>
              <Typography variant="h6">Configurações de Notificações</Typography>

              <Box>
                <Typography variant="subtitle1" sx={{ mb: 2 }}>
                  Notificações no Navegador
                </Typography>

                <FormControlLabel
                  control={<Switch defaultChecked />}
                  label="Habilitar notificações push no navegador"
                />

                <FormControlLabel
                  control={<Switch defaultChecked />}
                  label="Notificar novas mensagens"
                />

                <FormControlLabel
                  control={<Switch defaultChecked />}
                  label="Notificar quando uma conversa for atribuída a você"
                />

                <FormControlLabel
                  control={<Switch />}
                  label="Notificar mudanças de status das conversas"
                />
              </Box>

              <Divider />

              <Box>
                <Typography variant="subtitle1" sx={{ mb: 2 }}>
                  Notificações por E-mail
                </Typography>

                <FormControlLabel
                  control={<Switch />}
                  label="Enviar resumo diário de conversas não respondidas"
                />

                <FormControlLabel
                  control={<Switch />}
                  label="Notificar por e-mail quando houver conversas urgentes"
                />
              </Box>

              <Divider />

              <Box>
                <Typography variant="subtitle1" sx={{ mb: 2 }}>
                  Sons
                </Typography>

                <FormControlLabel
                  control={<Switch defaultChecked />}
                  label="Som ao receber nova mensagem"
                />

                <FormControlLabel
                  control={<Switch />}
                  label="Som ao enviar mensagem"
                />
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  variant="contained"
                  startIcon={<Iconify icon={'solar:diskette-bold' as any} />}
                >
                  Salvar Configurações
                </Button>
              </Box>
            </Stack>
          </TabPanel>
        </CardContent>
      </Card>
    </Container>
  );
}
