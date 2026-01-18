'use client';

import type { Theme, SxProps } from '@mui/material/styles';
import type { ButtonBaseProps } from '@mui/material/ButtonBase';

import { usePopover } from 'minimal-shared/hooks';
import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';
import MenuList from '@mui/material/MenuList';
import MenuItem from '@mui/material/MenuItem';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import ButtonBase from '@mui/material/ButtonBase';
import Button, { buttonClasses } from '@mui/material/Button';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { supabase } from 'src/lib/supabase';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { CustomPopover } from 'src/components/custom-popover';

import { useAuthContext } from 'src/auth/hooks';

// ----------------------------------------------------------------------

interface Organization {
  id: string;
  name: string;
  logo?: string | null;
  plan?: string;
  slug?: string;
}

export type WorkspacesPopoverProps = ButtonBaseProps & {
  data?: Organization[];
};

export function WorkspacesPopover({ data, sx, ...other }: WorkspacesPopoverProps) {
  const router = useRouter();
  const { user } = useAuthContext();
  const mediaQuery = 'sm';

  const { open, anchorEl, onClose, onOpen } = usePopover();

  const [organizations, setOrganizations] = useState<Organization[]>(data || []);
  const [currentOrg, setCurrentOrg] = useState<Organization | null>(null);
  const [loading, setLoading] = useState(!data);

  // Fetch user organizations
  useEffect(() => {
    async function fetchOrganizations() {
      if (data) {
        setOrganizations(data);
        setCurrentOrg(data[0] || null);
        return;
      }

      try {
        setLoading(true);
        const { data: { user: authUser } } = await supabase.auth.getUser();

        if (!authUser) return;

        // Get organizations the user is member of
        const { data: memberships, error: memberError } = await supabase
          .from('organization_members')
          .select(`
            organization_id,
            role,
            organizations:organization_id (
              id,
              name,
              slug,
              logo,
              plan
            )
          `)
          .eq('user_id', authUser.id)
          .eq('is_active', true);

        if (memberError) {
          // Se a tabela não existir ou houver erro de permissão, continua sem organizações
          console.warn('Aviso ao buscar organizacoes (pode ser normal para novos usuarios):', memberError.message || memberError);
          setOrganizations([]);
          setCurrentOrg(null);
          return;
        }

        const orgs: Organization[] = (memberships || [])
          .filter((m: any) => m.organizations)
          .map((m: any) => ({
            id: m.organizations.id,
            name: m.organizations.name || 'Organizacao',
            logo: m.organizations.logo,
            plan: m.organizations.plan || 'Free',
            slug: m.organizations.slug,
          }));

        setOrganizations(orgs);

        // Set current organization from user context or first one
        if (user?.organization_id) {
          const current = orgs.find((o) => o.id === user.organization_id);
          setCurrentOrg(current || orgs[0] || null);
        } else if (orgs.length > 0) {
          setCurrentOrg(orgs[0]);
        }
      } catch (error) {
        console.error('Erro ao carregar organizacoes:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchOrganizations();
  }, [data, user?.organization_id]);

  const handleChangeWorkspace = useCallback(
    async (newOrg: Organization) => {
      setCurrentOrg(newOrg);
      onClose();

      // Optionally update user's active organization
      // This could trigger a page reload or context update
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        if (authUser) {
          await supabase
            .from('users')
            .update({ active_organization_id: newOrg.id })
            .eq('id', authUser.id);

          // Reload to apply new organization context
          window.location.reload();
        }
      } catch (error) {
        console.error('Erro ao trocar organizacao:', error);
      }
    },
    [onClose]
  );

  const handleCreateWorkspace = () => {
    onClose();
    router.push(paths.dashboard.settings.organization);
  };

  const buttonBg: SxProps<Theme> = {
    height: 1,
    zIndex: -1,
    opacity: 0,
    content: "''",
    borderRadius: 1,
    position: 'absolute',
    visibility: 'hidden',
    bgcolor: 'action.hover',
    width: 'calc(100% + 8px)',
    transition: (theme) =>
      theme.transitions.create(['opacity', 'visibility'], {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.shorter,
      }),
    ...(open && {
      opacity: 1,
      visibility: 'visible',
    }),
  };

  const getPlanColor = (plan?: string) => {
    switch (plan?.toLowerCase()) {
      case 'pro':
      case 'premium':
        return 'info';
      case 'enterprise':
        return 'warning';
      case 'free':
      default:
        return 'default';
    }
  };

  const renderButton = () => {
    if (loading) {
      return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Skeleton variant="circular" width={24} height={24} />
          <Skeleton variant="text" width={80} sx={{ display: { xs: 'none', [mediaQuery]: 'block' } }} />
        </Box>
      );
    }

    if (!currentOrg) {
      return (
        <ButtonBase
          disableRipple
          onClick={() => router.push(paths.dashboard.settings.organization)}
          sx={[
            {
              py: 0.5,
              gap: { xs: 0.5, [mediaQuery]: 1 },
              '&::before': buttonBg,
            },
            ...(Array.isArray(sx) ? sx : [sx]),
          ]}
          {...other}
        >
          <Iconify icon="solar:home-2-outline" width={24} sx={{ color: 'text.disabled' }} />
          <Box
            component="span"
            sx={{ typography: 'subtitle2', display: { xs: 'none', [mediaQuery]: 'inline-flex' } }}
          >
            Criar Organizacao
          </Box>
        </ButtonBase>
      );
    }

    return (
      <ButtonBase
        disableRipple
        onClick={onOpen}
        sx={[
          {
            py: 0.5,
            gap: { xs: 0.5, [mediaQuery]: 1 },
            '&::before': buttonBg,
          },
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
        {...other}
      >
        {currentOrg.logo ? (
          <Box
            component="img"
            alt={currentOrg.name}
            src={currentOrg.logo}
            sx={{ width: 24, height: 24, borderRadius: '50%', objectFit: 'cover' }}
          />
        ) : (
          <Avatar
            sx={{
              width: 24,
              height: 24,
              fontSize: 12,
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
            }}
          >
            {currentOrg.name?.charAt(0)?.toUpperCase()}
          </Avatar>
        )}

        <Box
          component="span"
          sx={{ typography: 'subtitle2', display: { xs: 'none', [mediaQuery]: 'inline-flex' } }}
        >
          {currentOrg.name}
        </Box>

        <Label
          color={getPlanColor(currentOrg.plan)}
          sx={{
            height: 22,
            cursor: 'inherit',
            display: { xs: 'none', [mediaQuery]: 'inline-flex' },
          }}
        >
          {currentOrg.plan || 'Free'}
        </Label>

        <Iconify width={16} icon="carbon:chevron-sort" sx={{ color: 'text.disabled' }} />
      </ButtonBase>
    );
  };

  const renderMenuList = () => (
    <CustomPopover
      open={open}
      anchorEl={anchorEl}
      onClose={onClose}
      slotProps={{
        arrow: { placement: 'top-left' },
        paper: { sx: { mt: 0.5, ml: -1.55, width: 280 } },
      }}
    >
      <Box sx={{ p: 2, pb: 1.5 }}>
        <Typography variant="overline" sx={{ color: 'text.secondary' }}>
          Organizacoes
        </Typography>
      </Box>

      <Scrollbar sx={{ maxHeight: 280 }}>
        <MenuList sx={{ px: 1 }}>
          {organizations.length === 0 ? (
            <Box sx={{ py: 3, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                Nenhuma organizacao encontrada
              </Typography>
            </Box>
          ) : (
            organizations.map((org) => (
              <MenuItem
                key={org.id}
                selected={org.id === currentOrg?.id}
                onClick={() => handleChangeWorkspace(org)}
                sx={{
                  height: 56,
                  borderRadius: 1,
                  mb: 0.5,
                }}
              >
                {org.logo ? (
                  <Box
                    component="img"
                    alt={org.name}
                    src={org.logo}
                    sx={{ width: 32, height: 32, borderRadius: '50%', mr: 1.5, objectFit: 'cover' }}
                  />
                ) : (
                  <Avatar
                    sx={{
                      width: 32,
                      height: 32,
                      mr: 1.5,
                      fontSize: 14,
                      bgcolor: 'primary.main',
                      color: 'primary.contrastText',
                    }}
                  >
                    {org.name?.charAt(0)?.toUpperCase()}
                  </Avatar>
                )}

                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography
                    noWrap
                    variant="subtitle2"
                    sx={{ fontWeight: org.id === currentOrg?.id ? 600 : 400 }}
                  >
                    {org.name}
                  </Typography>
                  {org.slug && (
                    <Typography variant="caption" color="text.secondary" noWrap>
                      {org.slug}
                    </Typography>
                  )}
                </Box>

                <Label color={getPlanColor(org.plan)} sx={{ ml: 1 }}>
                  {org.plan || 'Free'}
                </Label>
              </MenuItem>
            ))
          )}
        </MenuList>
      </Scrollbar>

      <Divider sx={{ my: 0.5, borderStyle: 'dashed' }} />

      <Box sx={{ p: 1 }}>
        <Button
          fullWidth
          color="inherit"
          startIcon={<Iconify width={18} icon="mingcute:add-line" />}
          onClick={handleCreateWorkspace}
          sx={{
            gap: 2,
            justifyContent: 'flex-start',
            fontWeight: 'fontWeightMedium',
            [`& .${buttonClasses.startIcon}`]: {
              m: 0,
              width: 24,
              height: 24,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            },
          }}
        >
          Criar nova organizacao
        </Button>

        <Button
          fullWidth
          color="inherit"
          startIcon={<Iconify width={18} icon="solar:settings-bold" />}
          onClick={() => {
            onClose();
            router.push(paths.dashboard.settings.organization);
          }}
          sx={{
            gap: 2,
            justifyContent: 'flex-start',
            fontWeight: 'fontWeightMedium',
            [`& .${buttonClasses.startIcon}`]: {
              m: 0,
              width: 24,
              height: 24,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            },
          }}
        >
          Configurar organizacao
        </Button>
      </Box>
    </CustomPopover>
  );

  return (
    <>
      {renderButton()}
      {renderMenuList()}
    </>
  );
}
