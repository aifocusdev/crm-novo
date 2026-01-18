'use client';

import type { Activity, ActivityType, ActivityFilters } from 'src/services/activities';

import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import Tooltip from '@mui/material/Tooltip';
import { alpha } from '@mui/material/styles';
import MenuItem from '@mui/material/MenuItem';
import Container from '@mui/material/Container';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import CircularProgress from '@mui/material/CircularProgress';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { fToNow } from 'src/utils/format-time';

import { activitiesService } from 'src/services/activities';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { EmptyContent } from 'src/components/empty-content';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

// ----------------------------------------------------------------------

const ACTIVITY_TYPES: { value: ActivityType | ''; label: string; icon: string; color: string }[] = [
  { value: '', label: 'Todos', icon: 'solar:list-bold', color: 'default' },
  { value: 'call', label: 'Ligacao', icon: 'solar:phone-bold', color: 'info' },
  { value: 'email', label: 'E-mail', icon: 'solar:letter-bold', color: 'primary' },
  { value: 'meeting', label: 'Reuniao', icon: 'solar:users-group-rounded-bold', color: 'success' },
  { value: 'note', label: 'Nota', icon: 'solar:document-text-bold', color: 'warning' },
  { value: 'whatsapp', label: 'WhatsApp', icon: 'ic:baseline-whatsapp', color: 'success' },
  { value: 'task', label: 'Tarefa', icon: 'solar:checklist-bold', color: 'secondary' },
  { value: 'status_change', label: 'Status', icon: 'solar:refresh-bold', color: 'info' },
  { value: 'document', label: 'Documento', icon: 'solar:file-bold', color: 'error' },
  { value: 'other', label: 'Outro', icon: 'solar:widget-bold', color: 'default' },
];

const RELATED_TYPES = [
  { value: '', label: 'Todos' },
  { value: 'company', label: 'Empresas' },
  { value: 'contact', label: 'Contatos' },
  { value: 'task', label: 'Tarefas' },
  { value: 'contract', label: 'Contratos' },
  { value: 'proposal', label: 'Propostas' },
];

// ----------------------------------------------------------------------

export function ActivitiesListView() {
  const router = useRouter();

  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<ActivityFilters>({
    type: undefined,
    related_type: undefined,
    limit: 100,
  });

  const fetchActivities = useCallback(async () => {
    try {
      setLoading(true);
      const data = await activitiesService.list(filters);
      setActivities(data);
    } catch (error) {
      console.error('Error fetching activities:', error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  const handleFilterType = (type: string) => {
    setFilters((prev) => ({
      ...prev,
      type: type as ActivityType | undefined,
    }));
  };

  const handleFilterRelatedType = (relatedType: string) => {
    setFilters((prev) => ({
      ...prev,
      related_type: relatedType || undefined,
    }));
  };

  const getActivityIcon = (type: ActivityType) => ACTIVITY_TYPES.find((t) => t.value === type)?.icon || 'solar:widget-bold';

  const getActivityColor = (type: ActivityType) => ACTIVITY_TYPES.find((t) => t.value === type)?.color || 'default';

  const getRelatedLink = (relatedType: string, relatedId: string): string | null => {
    switch (relatedType) {
      case 'company':
        return paths.dashboard.crm.companies.details(relatedId);
      case 'contact':
        return paths.dashboard.crm.contacts.details(relatedId);
      case 'task':
        return paths.dashboard.tasks.details(relatedId);
      case 'contract':
        return paths.dashboard.contracts.details(relatedId);
      case 'proposal':
        return paths.dashboard.proposals.details(relatedId);
      default:
        return null;
    }
  };

  const handleViewRelated = (relatedType: string, relatedId: string) => {
    const link = getRelatedLink(relatedType, relatedId);
    if (link) {
      router.push(link);
    }
  };

  // Group activities by date
  const groupedActivities = activities.reduce((groups, activity) => {
    const date = new Date(activity.created_at).toLocaleDateString('pt-BR');
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(activity);
    return groups;
  }, {} as Record<string, Activity[]>);

  return (
    <Container maxWidth="lg">
      <CustomBreadcrumbs
        heading="Historico de Atividades"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Atividades' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <Card>
        {/* Filters */}
        <Stack
          spacing={2}
          direction={{ xs: 'column', sm: 'row' }}
          sx={{ p: 2.5, borderBottom: (theme) => `1px solid ${theme.palette.divider}` }}
        >
          <TextField
            select
            size="small"
            label="Tipo"
            value={filters.type || ''}
            onChange={(e) => handleFilterType(e.target.value)}
            sx={{ minWidth: 150 }}
          >
            {ACTIVITY_TYPES.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Iconify icon={option.icon as any} width={20} />
                  <span>{option.label}</span>
                </Stack>
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            size="small"
            label="Modulo"
            value={filters.related_type || ''}
            onChange={(e) => handleFilterRelatedType(e.target.value)}
            sx={{ minWidth: 150 }}
          >
            {RELATED_TYPES.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
        </Stack>

        {/* Content */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
            <CircularProgress />
          </Box>
        ) : activities.length === 0 ? (
          <EmptyContent
            filled
            title="Nenhuma atividade encontrada"
            description="As atividades serao registradas automaticamente conforme voce interage com o sistema"
            sx={{ py: 10 }}
          />
        ) : (
          <Box sx={{ p: 3 }}>
            {Object.entries(groupedActivities).map(([date, dateActivities]) => (
              <Box key={date} sx={{ mb: 4 }}>
                <Typography variant="overline" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
                  {date}
                </Typography>

                <Stack spacing={2}>
                  {dateActivities.map((activity) => (
                    <Card
                      key={activity.id}
                      sx={{
                        p: 2,
                        bgcolor: (theme) => alpha(theme.palette.background.default, 0.8),
                        cursor: getRelatedLink(activity.related_type, activity.related_id) ? 'pointer' : 'default',
                        transition: 'all 0.2s',
                        '&:hover': {
                          bgcolor: 'action.hover',
                        },
                      }}
                      onClick={() => handleViewRelated(activity.related_type, activity.related_id)}
                    >
                      <Stack direction="row" spacing={2} alignItems="flex-start">
                        <Avatar
                          sx={{
                            width: 40,
                            height: 40,
                            bgcolor: (theme) => alpha(theme.palette[getActivityColor(activity.type) as keyof typeof theme.palette] as any || theme.palette.grey[500], 0.16),
                            color: `${getActivityColor(activity.type)}.main`,
                          }}
                        >
                          <Iconify icon={getActivityIcon(activity.type) as any} width={22} />
                        </Avatar>

                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.5 }}>
                            <Typography variant="subtitle2">{activity.title}</Typography>
                            <Label variant="soft" color={getActivityColor(activity.type) as any} sx={{ textTransform: 'capitalize' }}>
                              {ACTIVITY_TYPES.find((t) => t.value === activity.type)?.label || activity.type}
                            </Label>
                          </Stack>

                          {activity.description && (
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                              {activity.description}
                            </Typography>
                          )}

                          <Stack direction="row" alignItems="center" spacing={2}>
                            <Typography variant="caption" color="text.disabled">
                              {fToNow(activity.created_at)}
                            </Typography>

                            <Chip
                              size="small"
                              label={RELATED_TYPES.find((r) => r.value === activity.related_type)?.label || activity.related_type}
                              variant="outlined"
                              sx={{ height: 20, fontSize: '0.7rem' }}
                            />
                          </Stack>
                        </Box>

                        {getRelatedLink(activity.related_type, activity.related_id) && (
                          <Tooltip title="Ver detalhes">
                            <IconButton size="small">
                              <Iconify icon="eva:arrow-ios-forward-fill" />
                            </IconButton>
                          </Tooltip>
                        )}
                      </Stack>
                    </Card>
                  ))}
                </Stack>
              </Box>
            ))}
          </Box>
        )}
      </Card>
    </Container>
  );
}
