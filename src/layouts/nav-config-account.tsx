import type { AccountDrawerProps } from './components/account-drawer';

import { paths } from 'src/routes/paths';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export const _account: AccountDrawerProps['data'] = [
  { label: 'Home', href: paths.dashboard.root, icon: <Iconify icon="solar:home-angle-bold-duotone" /> },
  {
    label: 'Meu Perfil',
    href: paths.dashboard.profile.root,
    icon: <Iconify icon="custom:profile-duotone" />,
  },
  {
    label: 'Editar Perfil',
    href: paths.dashboard.profile.edit,
    icon: <Iconify icon="solar:pen-bold" />,
  },
  {
    label: 'Organizacao',
    href: paths.dashboard.settings.organization,
    icon: <Iconify icon="solar:users-group-rounded-bold-duotone" />,
  },
  {
    label: 'Seguranca',
    href: paths.dashboard.settings.security,
    icon: <Iconify icon="solar:shield-keyhole-bold-duotone" />,
  },
  {
    label: 'Notificacoes',
    href: paths.dashboard.settings.notifications,
    icon: <Iconify icon="solar:bell-bing-bold-duotone" />,
  },
];
