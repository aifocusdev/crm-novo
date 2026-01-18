'use client';

import type { UserProfile } from 'src/services/profile';

import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import { alpha } from '@mui/material/styles';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import CardContent from '@mui/material/CardContent';
import LinearProgress from '@mui/material/LinearProgress';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { fDate } from 'src/utils/format-time';

import { profileService } from 'src/services/profile';
import { DashboardContent } from 'src/layouts/dashboard';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

interface UserStats {
  totalTasks: number;
  completedTasks: number;
  totalProposals: number;
  acceptedProposals: number;
  totalContracts: number;
  activeContracts: number;
}

// ----------------------------------------------------------------------

export function ProfileView() {
  const router = useRouter();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [organization, setOrganization] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentTab, setCurrentTab] = useState('overview');

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [profileData, statsData, orgData] = await Promise.all([
        profileService.getCurrentProfile(),
        profileService.getUserStats(),
        profileService.getUserOrganization(),
      ]);

      setProfile(profileData);
      setStats(statsData);
      setOrganization(orgData);
    } catch (error) {
      console.error('Erro ao carregar dados do perfil:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleChangeTab = useCallback((event: React.SyntheticEvent, newValue: string) => {
    setCurrentTab(newValue);
  }, []);

  const getInitials = (name?: string | null) => {
    if (!name) return '?';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getRoleLabel = (role?: string) => {
    const roles: Record<string, string> = {
      owner: 'Proprietario',
      admin: 'Administrador',
      member: 'Membro',
      viewer: 'Visualizador',
    };
    return roles[role || ''] || role || 'Membro';
  };

  const renderLoadingSkeleton = () => (
    <DashboardContent>
      <Stack spacing={3}>
        <Skeleton variant="rectangular" height={280} sx={{ borderRadius: 2 }} />
        <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 2 }} />
      </Stack>
    </DashboardContent>
  );

  if (loading) {
    return renderLoadingSkeleton();
  }

  const displayName = profile?.display_name || `${profile?.first_name || ''} ${profile?.last_name || ''}`.trim() || profile?.email?.split('@')[0] || 'Usuario';

  const renderProfileHeader = () => (
    <Card sx={{ mb: 3 }}>
      {/* Cover Image */}
      <Box
        sx={{
          height: 180,
          bgcolor: (theme) => alpha(theme.palette.primary.main, 0.8),
          background: (theme) =>
            `linear-gradient(135deg, ${alpha(theme.palette.primary.dark, 0.9)} 0%, ${alpha(theme.palette.primary.main, 0.8)} 100%)`,
        }}
      />

      <CardContent sx={{ pt: 0 }}>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { sm: 'flex-end' }, mt: -8 }}>
          {/* Avatar */}
          <Avatar
            src={profile?.avatar_url || undefined}
            sx={{
              width: 120,
              height: 120,
              border: (theme) => `4px solid ${theme.palette.background.paper}`,
              boxShadow: (theme) => theme.shadows[8],
              fontSize: 40,
              bgcolor: 'primary.main',
            }}
          >
            {getInitials(displayName)}
          </Avatar>

          {/* Info */}
          <Box sx={{ flex: 1, ml: { sm: 3 }, mt: { xs: 2, sm: 0 }, mb: { sm: 1 } }}>
            <Typography variant="h4">{displayName}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {profile?.job_title || 'Sem cargo definido'}
              {organization?.organization && ` @ ${organization.organization.name}`}
            </Typography>

            {profile?.bio && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {profile.bio}
              </Typography>
            )}

            <Stack direction="row" spacing={2} sx={{ mt: 1.5 }} flexWrap="wrap">
              {profile?.location && (
                <Stack direction="row" spacing={0.5} alignItems="center">
                  <Iconify icon="mingcute:location-fill" width={18} sx={{ color: 'text.secondary' }} />
                  <Typography variant="body2" color="text.secondary">
                    {profile.location}
                  </Typography>
                </Stack>
              )}

              {profile?.email && (
                <Stack direction="row" spacing={0.5} alignItems="center">
                  <Iconify icon="solar:letter-bold" width={18} sx={{ color: 'text.secondary' }} />
                  <Typography variant="body2" color="text.secondary">
                    {profile.email}
                  </Typography>
                </Stack>
              )}

              {profile?.created_at && (
                <Stack direction="row" spacing={0.5} alignItems="center">
                  <Iconify icon="solar:calendar-date-bold" width={18} sx={{ color: 'text.secondary' }} />
                  <Typography variant="body2" color="text.secondary">
                    Membro desde {fDate(profile.created_at)}
                  </Typography>
                </Stack>
              )}
            </Stack>
          </Box>

          {/* Actions */}
          <Box sx={{ mt: { xs: 2, sm: 0 } }}>
            <Button
              variant="contained"
              startIcon={<Iconify icon="solar:pen-bold" />}
              onClick={() => router.push(paths.dashboard.profile.edit)}
            >
              Editar Perfil
            </Button>
          </Box>
        </Box>

        {/* Tabs */}
        <Tabs
          value={currentTab}
          onChange={handleChangeTab}
          sx={{ mt: 3, borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab value="overview" label="Visao Geral" />
          <Tab value="activity" label="Atividades" />
          <Tab value="settings" label="Configuracoes" />
        </Tabs>
      </CardContent>
    </Card>
  );

  const renderStats = () => {
    if (!stats) return null;

    const statsCards = [
      {
        label: 'Tarefas',
        value: stats.completedTasks,
        total: stats.totalTasks,
        icon: 'solar:checklist-bold',
        color: 'info',
        progress: stats.totalTasks > 0 ? (stats.completedTasks / stats.totalTasks) * 100 : 0,
      },
      {
        label: 'Propostas',
        value: stats.acceptedProposals,
        total: stats.totalProposals,
        icon: 'solar:document-text-bold',
        color: 'success',
        progress: stats.totalProposals > 0 ? (stats.acceptedProposals / stats.totalProposals) * 100 : 0,
      },
      {
        label: 'Contratos',
        value: stats.activeContracts,
        total: stats.totalContracts,
        icon: 'solar:file-check-bold',
        color: 'warning',
        progress: stats.totalContracts > 0 ? (stats.activeContracts / stats.totalContracts) * 100 : 0,
      },
    ];

    return (
      <Grid container spacing={3}>
        {statsCards.map((stat) => (
          <Grid key={stat.label} size={{ xs: 12, sm: 4 }}>
            <Card sx={{ p: 3 }}>
              <Stack direction="row" alignItems="center" spacing={2}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 1.5,
                    bgcolor: (theme) => alpha((theme.palette as any)[stat.color].main, 0.12),
                  }}
                >
                  <Iconify
                    icon={stat.icon as any}
                    width={24}
                    sx={{ color: `${stat.color}.main` }}
                  />
                </Box>

                <Box sx={{ flex: 1 }}>
                  <Typography variant="h4">
                    {stat.value}
                    <Typography component="span" variant="body2" color="text.secondary">
                      /{stat.total}
                    </Typography>
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {stat.label}
                  </Typography>
                </Box>
              </Stack>

              <LinearProgress
                variant="determinate"
                value={stat.progress}
                color={stat.color as any}
                sx={{ mt: 2, height: 6, borderRadius: 1 }}
              />
            </Card>
          </Grid>
        ))}
      </Grid>
    );
  };

  const renderOverview = () => (
    <Grid container spacing={3}>
      {/* Stats */}
      <Grid size={{ xs: 12 }}>
        {renderStats()}
      </Grid>

      {/* Info Cards */}
      <Grid size={{ xs: 12, md: 6 }}>
        <Card sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Informacoes Pessoais
          </Typography>

          <Stack spacing={2}>
            <Stack direction="row" justifyContent="space-between">
              <Typography variant="body2" color="text.secondary">Nome Completo</Typography>
              <Typography variant="body2">{displayName}</Typography>
            </Stack>

            <Divider />

            <Stack direction="row" justifyContent="space-between">
              <Typography variant="body2" color="text.secondary">Email</Typography>
              <Typography variant="body2">{profile?.email || '-'}</Typography>
            </Stack>

            <Divider />

            <Stack direction="row" justifyContent="space-between">
              <Typography variant="body2" color="text.secondary">Telefone</Typography>
              <Typography variant="body2">{profile?.phone || '-'}</Typography>
            </Stack>

            <Divider />

            <Stack direction="row" justifyContent="space-between">
              <Typography variant="body2" color="text.secondary">Cargo</Typography>
              <Typography variant="body2">{profile?.job_title || '-'}</Typography>
            </Stack>

            <Divider />

            <Stack direction="row" justifyContent="space-between">
              <Typography variant="body2" color="text.secondary">Localizacao</Typography>
              <Typography variant="body2">{profile?.location || '-'}</Typography>
            </Stack>

            <Divider />

            <Stack direction="row" justifyContent="space-between">
              <Typography variant="body2" color="text.secondary">Website</Typography>
              <Typography variant="body2">
                {profile?.website ? (
                  <a href={profile.website} target="_blank" rel="noopener noreferrer">
                    {profile.website}
                  </a>
                ) : (
                  '-'
                )}
              </Typography>
            </Stack>
          </Stack>
        </Card>
      </Grid>

      {/* Organization Card */}
      <Grid size={{ xs: 12, md: 6 }}>
        <Card sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Organizacao
          </Typography>

          {organization?.organization ? (
            <Stack spacing={2}>
              <Stack direction="row" alignItems="center" spacing={2}>
                {organization.organization.logo ? (
                  <Box
                    component="img"
                    src={organization.organization.logo}
                    sx={{ width: 48, height: 48, borderRadius: 1, objectFit: 'cover' }}
                  />
                ) : (
                  <Avatar sx={{ width: 48, height: 48 }}>
                    {organization.organization.name?.charAt(0)?.toUpperCase()}
                  </Avatar>
                )}
                <Box>
                  <Typography variant="subtitle1">{organization.organization.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {organization.organization.slug}
                  </Typography>
                </Box>
              </Stack>

              <Divider />

              <Stack direction="row" justifyContent="space-between">
                <Typography variant="body2" color="text.secondary">Seu Papel</Typography>
                <Typography variant="body2">{getRoleLabel(organization.membership?.role)}</Typography>
              </Stack>

              <Divider />

              <Stack direction="row" justifyContent="space-between">
                <Typography variant="body2" color="text.secondary">Plano</Typography>
                <Typography variant="body2">{organization.organization.plan || 'Free'}</Typography>
              </Stack>

              <Divider />

              <Stack direction="row" justifyContent="space-between">
                <Typography variant="body2" color="text.secondary">Membro desde</Typography>
                <Typography variant="body2">
                  {organization.membership?.joined_at ? fDate(organization.membership.joined_at) : '-'}
                </Typography>
              </Stack>

              <Button
                variant="outlined"
                startIcon={<Iconify icon="solar:settings-bold" />}
                onClick={() => router.push(paths.dashboard.settings.organization)}
                sx={{ mt: 1 }}
              >
                Configurar Organizacao
              </Button>
            </Stack>
          ) : (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Iconify icon="solar:home-2-outline" width={48} sx={{ color: 'text.disabled', mb: 2 }} />
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Voce ainda nao faz parte de nenhuma organizacao
              </Typography>
              <Button
                variant="contained"
                startIcon={<Iconify icon="mingcute:add-line" />}
                onClick={() => router.push(paths.dashboard.settings.organization)}
              >
                Criar Organizacao
              </Button>
            </Box>
          )}
        </Card>
      </Grid>

      {/* Social Links */}
      {profile?.social_links && Object.values(profile.social_links).some((v) => v) && (
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Redes Sociais
            </Typography>

            <Stack spacing={2}>
              {profile.social_links.linkedin && (
                <Stack direction="row" alignItems="center" spacing={2}>
                  <Iconify icon="socials:linkedin" width={24} sx={{ color: '#0077B5' }} />
                  <Typography
                    variant="body2"
                    component="a"
                    href={profile.social_links.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ color: 'text.primary' }}
                  >
                    LinkedIn
                  </Typography>
                </Stack>
              )}

              {profile.social_links.twitter && (
                <Stack direction="row" alignItems="center" spacing={2}>
                  <Iconify icon="socials:twitter" width={24} sx={{ color: '#1DA1F2' }} />
                  <Typography
                    variant="body2"
                    component="a"
                    href={profile.social_links.twitter}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ color: 'text.primary' }}
                  >
                    Twitter
                  </Typography>
                </Stack>
              )}

              {profile.social_links.github && (
                <Stack direction="row" alignItems="center" spacing={2}>
                  <Iconify icon="socials:github" width={24} />
                  <Typography
                    variant="body2"
                    component="a"
                    href={profile.social_links.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ color: 'text.primary' }}
                  >
                    GitHub
                  </Typography>
                </Stack>
              )}

              {profile.social_links.instagram && (
                <Stack direction="row" alignItems="center" spacing={2}>
                  <Iconify icon="socials:instagram" width={24} sx={{ color: '#E4405F' }} />
                  <Typography
                    variant="body2"
                    component="a"
                    href={profile.social_links.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ color: 'text.primary' }}
                  >
                    Instagram
                  </Typography>
                </Stack>
              )}
            </Stack>
          </Card>
        </Grid>
      )}
    </Grid>
  );

  const renderActivity = () => (
    <Card sx={{ p: 3 }}>
      <Typography variant="h6" sx={{ mb: 2 }}>
        Atividades Recentes
      </Typography>

      <Box sx={{ textAlign: 'center', py: 6 }}>
        <Iconify icon="solar:clock-circle-bold" width={48} sx={{ color: 'text.disabled', mb: 2 }} />
        <Typography variant="body2" color="text.secondary">
          Historico de atividades sera exibido aqui
        </Typography>
        <Button
          variant="outlined"
          sx={{ mt: 2 }}
          onClick={() => router.push(paths.dashboard.activities.root)}
        >
          Ver todas as atividades
        </Button>
      </Box>
    </Card>
  );

  const renderSettings = () => (
    <Grid container spacing={3}>
      <Grid size={{ xs: 12, md: 6 }}>
        <Card sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Acoes Rapidas
          </Typography>

          <Stack spacing={2}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<Iconify icon="solar:pen-bold" />}
              onClick={() => router.push(paths.dashboard.profile.edit)}
            >
              Editar Perfil
            </Button>

            <Button
              fullWidth
              variant="outlined"
              startIcon={<Iconify icon="solar:lock-password-outline" />}
              onClick={() => router.push(paths.dashboard.settings.security)}
            >
              Alterar Senha
            </Button>

            <Button
              fullWidth
              variant="outlined"
              startIcon={<Iconify icon="solar:bell-bing-bold" />}
              onClick={() => router.push(paths.dashboard.settings.notifications)}
            >
              Configurar Notificacoes
            </Button>

            <Button
              fullWidth
              variant="outlined"
              startIcon={<Iconify icon="solar:home-2-outline" />}
              onClick={() => router.push(paths.dashboard.settings.organization)}
            >
              Configurar Organizacao
            </Button>
          </Stack>
        </Card>
      </Grid>

      <Grid size={{ xs: 12, md: 6 }}>
        <Card sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Preferencias
          </Typography>

          <Stack spacing={2}>
            <Stack direction="row" justifyContent="space-between">
              <Typography variant="body2" color="text.secondary">Idioma</Typography>
              <Typography variant="body2">{profile?.language || 'Portugues (BR)'}</Typography>
            </Stack>

            <Divider />

            <Stack direction="row" justifyContent="space-between">
              <Typography variant="body2" color="text.secondary">Fuso Horario</Typography>
              <Typography variant="body2">{profile?.timezone || 'America/Sao_Paulo'}</Typography>
            </Stack>
          </Stack>
        </Card>
      </Grid>
    </Grid>
  );

  return (
    <DashboardContent>
      {renderProfileHeader()}

      {currentTab === 'overview' && renderOverview()}
      {currentTab === 'activity' && renderActivity()}
      {currentTab === 'settings' && renderSettings()}
    </DashboardContent>
  );
}
