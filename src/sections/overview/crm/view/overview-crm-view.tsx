'use client';

import type { IconifyProps } from 'src/components/iconify';

import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import CardHeader from '@mui/material/CardHeader';
import LinearProgress from '@mui/material/LinearProgress';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { fNumber, fPercent, fCurrency } from 'src/utils/format-number';

import { DashboardContent } from 'src/layouts/dashboard';
import { SeoIllustration } from 'src/assets/illustrations';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { svgColorClasses } from 'src/components/svg-color';

// Helper para passar icones como any
const icon = (name: string) => name as IconifyProps['icon'];

import { companiesApi } from 'src/services/crm';
import { tasksService } from 'src/services/tasks';
import { proposalsService } from 'src/services/proposals';
import { contractsService } from 'src/services/contracts';

import { useAuthContext } from 'src/auth/hooks';

import { CrmWidget } from '../crm-widget';
import { CrmWelcome } from '../crm-welcome';
import { CrmWidgetSummary } from '../crm-widget-summary';

// ----------------------------------------------------------------------

interface DashboardStats {
  companies: {
    total: number;
    leads: number;
    prospects: number;
    customers: number;
  };
  tasks: {
    total: number;
    pending: number;
    inProgress: number;
    completed: number;
    overdue: number;
  };
  proposals: {
    total: number;
    draft: number;
    sent: number;
    accepted: number;
    rejected: number;
    totalValue: number;
  };
  contracts: {
    total: number;
    active: number;
    draft: number;
    pendingSignature: number;
    expired: number;
    totalValue: number;
  };
}

const initialStats: DashboardStats = {
  companies: { total: 0, leads: 0, prospects: 0, customers: 0 },
  tasks: { total: 0, pending: 0, inProgress: 0, completed: 0, overdue: 0 },
  proposals: { total: 0, draft: 0, sent: 0, accepted: 0, rejected: 0, totalValue: 0 },
  contracts: { total: 0, active: 0, draft: 0, pendingSignature: 0, expired: 0, totalValue: 0 },
};

export function OverviewCRMView() {
  const { user } = useAuthContext();
  const router = useRouter();
  const theme = useTheme();

  const [stats, setStats] = useState<DashboardStats>(initialStats);
  const [loading, setLoading] = useState(true);
  const [recentTasks, setRecentTasks] = useState<any[]>([]);

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);

      // Buscar todas as estatísticas em paralelo
      const [companies, taskStats, proposalStats, contractStats, tasks] = await Promise.all([
        companiesApi.list(),
        tasksService.getStats(),
        proposalsService.getStats(),
        contractsService.getStats(),
        tasksService.list({ status: 'todo' }),
      ]);

      // Processar empresas
      const totalCompanies = companies.length;
      const totalLeads = companies.filter((c) => c.status === 'lead').length;
      const totalProspects = companies.filter((c) => c.status === 'prospect').length;
      const totalCustomers = companies.filter((c) => c.status === 'customer').length;

      setStats({
        companies: {
          total: totalCompanies,
          leads: totalLeads,
          prospects: totalProspects,
          customers: totalCustomers,
        },
        tasks: taskStats,
        proposals: proposalStats,
        contracts: contractStats,
      });

      // Tarefas recentes (primeiras 5 pendentes)
      setRecentTasks(tasks.slice(0, 5));
    } catch (error) {
      console.error('Erro ao carregar estatísticas:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const taskCompletionRate = stats.tasks.total > 0
    ? (stats.tasks.completed / stats.tasks.total) * 100
    : 0;

  const proposalAcceptanceRate = stats.proposals.total > 0
    ? (stats.proposals.accepted / stats.proposals.total) * 100
    : 0;

  return (
    <DashboardContent maxWidth="xl">
      <Grid container spacing={3}>
        {/* Welcome Card */}
        <Grid size={{ xs: 12, md: 8 }}>
          <CrmWelcome
            title={`Bem-vindo de volta! \n ${user?.displayName || user?.email}`}
            description="Gerencie suas empresas, contatos, vendas e muito mais em um so lugar."
            img={<SeoIllustration hideBackground />}
            action={
              <Button
                variant="contained"
                color="primary"
                onClick={() => router.push(paths.dashboard.crm.companies.new)}
              >
                Nova Empresa
              </Button>
            }
          />
        </Grid>

        {/* Quick Stats Widgets */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Box sx={{ gap: 3, display: 'flex', flexDirection: 'column' }}>
            <CrmWidget
              title="Total de Empresas"
              total={stats.companies.total}
              icon={icon('solar:buildings-3-bold')}
              chart={{ series: 100 }}
            />

            <CrmWidget
              title="Tarefas Atrasadas"
              total={stats.tasks.overdue}
              icon={icon('solar:clock-circle-bold')}
              chart={{
                series: stats.tasks.total > 0 ? (stats.tasks.overdue / stats.tasks.total) * 100 : 0,
                colors: [theme.vars.palette.error.light, theme.vars.palette.error.main],
              }}
              sx={{ bgcolor: 'error.dark', [`& .${svgColorClasses.root}`]: { color: 'error.light' } }}
            />
          </Box>
        </Grid>

        {/* Company Stats */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <CrmWidgetSummary
            title="Total de Empresas"
            percent={0}
            total={stats.companies.total}
            chart={{
              categories: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago'],
              series: [15, 18, 12, 51, 68, 11, 39, 37],
            }}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <CrmWidgetSummary
            title="Leads"
            percent={0}
            total={stats.companies.leads}
            chart={{
              colors: [theme.palette.warning.main],
              categories: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago'],
              series: [20, 41, 63, 33, 28, 35, 50, 46],
            }}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <CrmWidgetSummary
            title="Prospects"
            percent={0}
            total={stats.companies.prospects}
            chart={{
              colors: [theme.palette.info.main],
              categories: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago'],
              series: [18, 19, 31, 8, 16, 37, 12, 33],
            }}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <CrmWidgetSummary
            title="Clientes"
            percent={0}
            total={stats.companies.customers}
            chart={{
              colors: [theme.palette.success.main],
              categories: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago'],
              series: [22, 8, 35, 50, 82, 84, 77, 12],
            }}
          />
        </Grid>

        {/* Tasks Overview */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ height: '100%' }}>
            <CardHeader title="Visao Geral de Tarefas" />
            <Stack spacing={2} sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  Total de Tarefas
                </Typography>
                <Typography variant="h4">{fNumber(stats.tasks.total)}</Typography>
              </Box>

              <Divider />

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Iconify icon={icon('solar:clock-circle-bold')} sx={{ color: 'warning.main' }} />
                  <Typography variant="body2">Pendentes</Typography>
                </Box>
                <Label color="warning">{stats.tasks.pending}</Label>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Iconify icon={icon('solar:play-circle-bold')} sx={{ color: 'info.main' }} />
                  <Typography variant="body2">Em Progresso</Typography>
                </Box>
                <Label color="info">{stats.tasks.inProgress}</Label>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Iconify icon={icon('solar:check-circle-bold')} sx={{ color: 'success.main' }} />
                  <Typography variant="body2">Concluidas</Typography>
                </Box>
                <Label color="success">{stats.tasks.completed}</Label>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Iconify icon={icon('solar:danger-triangle-bold')} sx={{ color: 'error.main' }} />
                  <Typography variant="body2">Atrasadas</Typography>
                </Box>
                <Label color="error">{stats.tasks.overdue}</Label>
              </Box>

              <Divider />

              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    Taxa de Conclusao
                  </Typography>
                  <Typography variant="body2" fontWeight="bold">
                    {fPercent(taskCompletionRate)}
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={taskCompletionRate}
                  color="success"
                  sx={{ height: 8, borderRadius: 1 }}
                />
              </Box>

              <Button
                fullWidth
                variant="outlined"
                onClick={() => router.push(paths.dashboard.tasks?.root || '/dashboard/tasks')}
              >
                Ver Todas as Tarefas
              </Button>
            </Stack>
          </Card>
        </Grid>

        {/* Proposals Overview */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ height: '100%' }}>
            <CardHeader title="Visao Geral de Propostas" />
            <Stack spacing={2} sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  Valor Total Aceito
                </Typography>
                <Typography variant="h4" color="success.main">
                  {fCurrency(stats.proposals.totalValue)}
                </Typography>
              </Box>

              <Divider />

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Iconify icon={icon('solar:document-bold')} sx={{ color: 'text.secondary' }} />
                  <Typography variant="body2">Rascunhos</Typography>
                </Box>
                <Label color="default">{stats.proposals.draft}</Label>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Iconify icon={icon('solar:send-bold')} sx={{ color: 'info.main' }} />
                  <Typography variant="body2">Enviadas</Typography>
                </Box>
                <Label color="info">{stats.proposals.sent}</Label>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Iconify icon={icon('solar:check-circle-bold')} sx={{ color: 'success.main' }} />
                  <Typography variant="body2">Aceitas</Typography>
                </Box>
                <Label color="success">{stats.proposals.accepted}</Label>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Iconify icon={icon('solar:close-circle-bold')} sx={{ color: 'error.main' }} />
                  <Typography variant="body2">Rejeitadas</Typography>
                </Box>
                <Label color="error">{stats.proposals.rejected}</Label>
              </Box>

              <Divider />

              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    Taxa de Aceitacao
                  </Typography>
                  <Typography variant="body2" fontWeight="bold">
                    {fPercent(proposalAcceptanceRate)}
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={proposalAcceptanceRate}
                  color="success"
                  sx={{ height: 8, borderRadius: 1 }}
                />
              </Box>

              <Button
                fullWidth
                variant="outlined"
                onClick={() => router.push(paths.dashboard.proposals?.root || '/dashboard/proposals')}
              >
                Ver Todas as Propostas
              </Button>
            </Stack>
          </Card>
        </Grid>

        {/* Contracts Overview */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ height: '100%' }}>
            <CardHeader title="Visao Geral de Contratos" />
            <Stack spacing={2} sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  Valor Total Ativo
                </Typography>
                <Typography variant="h4" color="primary.main">
                  {fCurrency(stats.contracts.totalValue)}
                </Typography>
              </Box>

              <Divider />

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Iconify icon={icon('solar:document-bold')} sx={{ color: 'text.secondary' }} />
                  <Typography variant="body2">Rascunhos</Typography>
                </Box>
                <Label color="default">{stats.contracts.draft}</Label>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Iconify icon={icon('solar:pen-bold')} sx={{ color: 'warning.main' }} />
                  <Typography variant="body2">Aguardando Assinatura</Typography>
                </Box>
                <Label color="warning">{stats.contracts.pendingSignature}</Label>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Iconify icon={icon('solar:verified-check-bold')} sx={{ color: 'success.main' }} />
                  <Typography variant="body2">Ativos</Typography>
                </Box>
                <Label color="success">{stats.contracts.active}</Label>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Iconify icon={icon('solar:clock-circle-bold')} sx={{ color: 'error.main' }} />
                  <Typography variant="body2">Expirados</Typography>
                </Box>
                <Label color="error">{stats.contracts.expired}</Label>
              </Box>

              <Divider />

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  Total de Contratos
                </Typography>
                <Typography variant="h6">{fNumber(stats.contracts.total)}</Typography>
              </Box>

              <Button
                fullWidth
                variant="outlined"
                onClick={() => router.push(paths.dashboard.contracts?.root || '/dashboard/contracts')}
              >
                Ver Todos os Contratos
              </Button>
            </Stack>
          </Card>
        </Grid>

        {/* Recent Tasks */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardHeader
              title="Tarefas Pendentes"
              action={
                <Button
                  size="small"
                  onClick={() => router.push(paths.dashboard.tasks?.root || '/dashboard/tasks')}
                >
                  Ver Todas
                </Button>
              }
            />
            <Stack divider={<Divider />}>
              {recentTasks.length === 0 ? (
                <Box sx={{ p: 3, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    Nenhuma tarefa pendente
                  </Typography>
                </Box>
              ) : (
                recentTasks.map((task) => (
                  <Box
                    key={task.id}
                    sx={{
                      p: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      '&:hover': { bgcolor: 'action.hover', cursor: 'pointer' },
                    }}
                    onClick={() => router.push(`/dashboard/tasks/${task.id}/edit`)}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Iconify
                        icon={icon(
                          task.priority === 'urgent'
                            ? 'solar:danger-bold'
                            : task.priority === 'high'
                              ? 'solar:flag-bold'
                              : 'solar:checklist-minimalistic-bold'
                        )}
                        sx={{
                          color:
                            task.priority === 'urgent'
                              ? 'error.main'
                              : task.priority === 'high'
                                ? 'warning.main'
                                : 'text.secondary',
                        }}
                      />
                      <Box>
                        <Typography variant="subtitle2">{task.title}</Typography>
                        {task.company?.name && (
                          <Typography variant="caption" color="text.secondary">
                            {task.company.name}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                    {task.due_date && (
                      <Label
                        color={new Date(task.due_date) < new Date() ? 'error' : 'default'}
                        variant="soft"
                      >
                        {new Date(task.due_date).toLocaleDateString('pt-BR')}
                      </Label>
                    )}
                  </Box>
                ))
              )}
            </Stack>
          </Card>
        </Grid>

        {/* Quick Actions */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ height: '100%' }}>
            <CardHeader title="Acoes Rapidas" />
            <Box
              sx={{
                p: 3,
                gap: 2,
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
              }}
            >
              <Button
                variant="outlined"
                size="large"
                onClick={() => router.push(paths.dashboard.crm.companies.root)}
                sx={{ py: 3, flexDirection: 'column' }}
              >
                <Iconify icon={icon('solar:buildings-3-bold')} width={32} sx={{ mb: 1 }} />
                <Typography variant="subtitle2">Empresas</Typography>
              </Button>

              <Button
                variant="outlined"
                size="large"
                onClick={() => router.push(paths.dashboard.crm.contacts.root)}
                sx={{ py: 3, flexDirection: 'column' }}
              >
                <Iconify icon={icon('solar:users-group-rounded-bold')} width={32} sx={{ mb: 1 }} />
                <Typography variant="subtitle2">Contatos</Typography>
              </Button>

              <Button
                variant="outlined"
                size="large"
                onClick={() => router.push(paths.dashboard.kanban)}
                sx={{ py: 3, flexDirection: 'column' }}
              >
                <Iconify icon={icon('solar:widget-5-bold')} width={32} sx={{ mb: 1 }} />
                <Typography variant="subtitle2">Kanban</Typography>
              </Button>

              <Button
                variant="outlined"
                size="large"
                onClick={() => router.push(paths.dashboard.financial?.root || '/dashboard/financial')}
                sx={{ py: 3, flexDirection: 'column' }}
              >
                <Iconify icon={icon('solar:wallet-money-bold')} width={32} sx={{ mb: 1 }} />
                <Typography variant="subtitle2">Financeiro</Typography>
              </Button>

              <Button
                variant="outlined"
                size="large"
                onClick={() => router.push(paths.dashboard.tasks?.root || '/dashboard/tasks')}
                sx={{ py: 3, flexDirection: 'column' }}
              >
                <Iconify icon={icon('solar:checklist-bold')} width={32} sx={{ mb: 1 }} />
                <Typography variant="subtitle2">Tarefas</Typography>
              </Button>

              <Button
                variant="outlined"
                size="large"
                onClick={() => router.push(paths.dashboard.chat?.root || '/dashboard/chat')}
                sx={{ py: 3, flexDirection: 'column' }}
              >
                <Iconify icon={icon('solar:chat-round-dots-bold')} width={32} sx={{ mb: 1 }} />
                <Typography variant="subtitle2">Chat</Typography>
              </Button>
            </Box>
          </Card>
        </Grid>
      </Grid>
    </DashboardContent>
  );
}
