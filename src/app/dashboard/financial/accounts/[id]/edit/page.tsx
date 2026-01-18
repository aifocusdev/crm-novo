import { use } from 'react';

import { CONFIG } from 'src/global-config';

import { AccountEditView } from 'src/sections/financial/accounts/view';

// ----------------------------------------------------------------------

export const metadata = { title: `Editar Conta - Financeiro | Dashboard - ${CONFIG.appName}` };

type Props = {
  params: Promise<{ id: string }>;
};

export default function Page({ params }: Props) {
  const { id } = use(params);

  return <AccountEditView id={id} />;
}
