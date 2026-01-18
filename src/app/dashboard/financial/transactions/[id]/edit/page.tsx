import { use } from 'react';

import { CONFIG } from 'src/global-config';

import { TransactionEditView } from 'src/sections/financial/transactions/view';

// ----------------------------------------------------------------------

export const metadata = { title: `Editar Transação - Financeiro | Dashboard - ${CONFIG.appName}` };

type Props = {
  params: Promise<{ id: string }>;
};

export default function Page({ params }: Props) {
  const { id } = use(params);

  return <TransactionEditView id={id} />;
}
